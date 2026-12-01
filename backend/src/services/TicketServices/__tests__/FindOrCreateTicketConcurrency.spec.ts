import Contact from "../../../models/Contact";
import Ticket from "../../../models/Ticket";
import ShowTicketService from "../ShowTicketService";
import FindOrCreateTicketService from "../FindOrCreateTicketService";
import sequelize from "../../../database";

jest.mock("../../../database", () => ({
  __esModule: true,
  default: {
    transaction: jest.fn(async callback => callback({})),
    query: jest.fn()
  }
}));
jest.mock("../../../helpers/CheckSettings", () => ({
  GetCompanySetting: jest.fn().mockResolvedValue("0")
}));
jest.mock("../ShowTicketService");
jest.mock("../FindOrCreateATicketTrakingService");
jest.mock("../../CounterServices/IncrementCounter", () => ({
  incrementCounter: jest.fn()
}));

const query = sequelize.query as jest.Mock;

const openTicket = (id: number, contactId: number) =>
  ({
    id,
    contactId,
    status: "open",
    whatsappId: 16,
    companyId: 9,
    update: jest.fn()
  }) as unknown as Ticket;

afterEach(() => jest.restoreAllMocks());

it("does not serialize ticket lookups for different contacts in-process", async () => {
  let releaseFirstLock: () => void;
  const firstLock = new Promise<void>(resolve => {
    releaseFirstLock = resolve;
  });
  // The database lock for contact 1 is held by "someone else".
  query.mockImplementation(async (_sql, { replacements }) =>
    replacements.contactId === 1 ? firstLock : undefined
  );
  jest.spyOn(Ticket, "findOne").mockImplementation(async options => {
    const { contactId } = options.where as { contactId: number };
    return openTicket(contactId * 10, contactId);
  });
  (ShowTicketService as jest.Mock).mockImplementation(async id => ({ id }));

  const first = FindOrCreateTicketService({ id: 1 } as Contact, 16, 9);
  const second = FindOrCreateTicketService({ id: 2 } as Contact, 16, 9);

  // Contact 2 finishes while contact 1 is still waiting for its lock.
  await expect(second).resolves.toMatchObject({ ticket: { id: 20 } });

  releaseFirstLock();
  await expect(first).resolves.toMatchObject({ ticket: { id: 10 } });

  // The per-contact advisory lock is still requested for each contact.
  expect(query).toHaveBeenCalledWith(
    expect.stringContaining("pg_advisory_xact_lock"),
    expect.objectContaining({ replacements: { companyId: 9, contactId: 1 } })
  );
  expect(query).toHaveBeenCalledWith(
    expect.stringContaining("pg_advisory_xact_lock"),
    expect.objectContaining({ replacements: { companyId: 9, contactId: 2 } })
  );
});

it("retries once when the active-ticket unique index rejects the write", async () => {
  query.mockResolvedValue(undefined);
  const existing = openTicket(30, 3);
  jest
    .spyOn(Ticket, "findOne")
    .mockRejectedValueOnce({
      parent: { constraint: "tickets_one_active_individual_whatsapp" }
    })
    .mockResolvedValueOnce(existing);
  (ShowTicketService as jest.Mock).mockResolvedValue(existing);

  await expect(
    FindOrCreateTicketService({ id: 3 } as Contact, 16, 9)
  ).resolves.toMatchObject({ ticket: { id: 30 }, justCreated: false });
  expect(Ticket.findOne).toHaveBeenCalledTimes(2);
});
