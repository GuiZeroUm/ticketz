import sequelize from "../../../database";
import CampaignShipping from "../../../models/CampaignShipping";
import Contact from "../../../models/Contact";
import ContactCustomField from "../../../models/ContactCustomField";
import GroupQueue from "../../../models/GroupQueue";
import Message from "../../../models/Message";
import ProspeccaoLead from "../../../models/ProspeccaoLead";
import Schedule from "../../../models/Schedule";
import ScheduleAudienceContact from "../../../models/ScheduleAudienceContact";
import ScheduleDelivery from "../../../models/ScheduleDelivery";
import Ticket from "../../../models/Ticket";
import TicketNote from "../../../models/TicketNote";
import VoiceCall from "../../../models/VoiceCall";
import UpdateTicketService from "../../TicketServices/UpdateTicketService";
import MergeContactsService from "../MergeContactsService";

const mockCalls: string[] = [];
const transaction = { id: "tx" };

// Function declaration: hoisted together with the jest.mock factories.
function mockModel(name: string) {
  return {
    __esModule: true,
    default: {
      update: jest.fn(async () => {
        mockCalls.push(`${name}.update`);
        return [0];
      }),
      findAll: jest.fn(async () => []),
      findOne: jest.fn(async () => null),
      create: jest.fn(),
      destroy: jest.fn(async () => {
        mockCalls.push(`${name}.destroy`);
        return 0;
      })
    }
  };
}

jest.mock("../../../database", () => ({
  __esModule: true,
  default: {
    transaction: jest.fn(async (callback: (tx: unknown) => unknown) =>
      callback({ id: "tx" })
    ),
    query: jest.fn(async () => [[], 0])
  }
}));
jest.mock("../../../models/CampaignShipping", () =>
  mockModel("CampaignShipping")
);
jest.mock("../../../models/Contact", () => mockModel("Contact"));
jest.mock("../../../models/ContactCustomField", () =>
  mockModel("ContactCustomField")
);
jest.mock("../../../models/ContactTag", () => mockModel("ContactTag"));
jest.mock("../../../models/GroupQueue", () => mockModel("GroupQueue"));
jest.mock("../../../models/Message", () => mockModel("Message"));
jest.mock("../../../models/ProspeccaoLead", () => mockModel("ProspeccaoLead"));
jest.mock("../../../models/Schedule", () => mockModel("Schedule"));
jest.mock("../../../models/ScheduleAudienceContact", () =>
  mockModel("ScheduleAudienceContact")
);
jest.mock("../../../models/ScheduleDelivery", () =>
  mockModel("ScheduleDelivery")
);
jest.mock("../../../models/Ticket", () => mockModel("Ticket"));
jest.mock("../../../models/TicketNote", () => mockModel("TicketNote"));
jest.mock("../../../models/VoiceCall", () => mockModel("VoiceCall"));
jest.mock("../../../models/WhatsappLidMap", () => mockModel("WhatsappLidMap"));
jest.mock("../../TicketServices/UpdateTicketService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../ContactNamePolicy", () => ({
  __esModule: true,
  preserveLockedNameOnMerge: jest.fn(async () => null)
}));

const query = sequelize.query as unknown as jest.Mock;

const makeContact = (id: number, createdAt: string): Contact =>
  ({
    id,
    createdAt,
    update: jest.fn(),
    destroy: jest.fn(async () => {
      mockCalls.push(`Contact#${id}.destroy`);
    })
  }) as unknown as Contact;

const queryCalls = () =>
  query.mock.calls.map(([sql, options]: [string, Record<string, unknown>]) => ({
    sql: sql.replace(/\s+/g, " ").trim(),
    options
  }));

describe("MergeContactsService", () => {
  const companyId = 3;
  const winner = makeContact(10, "2026-01-01T00:00:00Z");
  const loser = makeContact(20, "2026-02-01T00:00:00Z");

  beforeEach(async () => {
    jest.clearAllMocks();
    mockCalls.length = 0;
    query.mockImplementation(async (sql: string) => {
      mockCalls.push(`query:${sql.replace(/\s+/g, " ").trim().slice(0, 40)}`);
      return [[], 0];
    });

    await MergeContactsService([winner, loser], { companyId });
  });

  it("runs inside a single transaction", () => {
    expect(sequelize.transaction).toHaveBeenCalledTimes(1);
  });

  it("keeps the previously migrated relations", () => {
    const where = { contactId: loser.id };
    expect(Message.update).toHaveBeenCalledWith(
      { contactId: winner.id },
      expect.objectContaining({ where: { ...where, companyId }, transaction })
    );
    expect(Ticket.update).toHaveBeenCalledWith(
      { contactId: winner.id },
      expect.objectContaining({ where: { ...where, companyId }, transaction })
    );
    [
      TicketNote,
      Schedule,
      ScheduleAudienceContact,
      ScheduleDelivery,
      ContactCustomField
    ].forEach(model => {
      expect(model.update).toHaveBeenCalledWith(
        { contactId: winner.id },
        expect.objectContaining({ where, transaction })
      );
    });
  });

  it("closes the loser's conflicting active tickets before moving tickets", () => {
    const closeCall = queryCalls().find(({ sql }) =>
      sql.startsWith("WITH conflicting AS")
    );

    expect(closeCall).toBeDefined();
    // Same predicate as the tickets_one_active_individual_whatsapp index.
    expect(closeCall.sql).toContain('loser."contactId" = :loserId');
    expect(closeCall.sql).toContain('winner."contactId" = :winnerId');
    expect(closeCall.sql).toContain('winner."whatsappId" = loser."whatsappId"');
    expect(closeCall.sql).toContain("loser.status IN ('open', 'pending')");
    expect(closeCall.sql).toContain("winner.status IN ('open', 'pending')");
    expect(closeCall.sql).toContain(
      "loser.channel = 'whatsapp' AND loser.\"isGroup\" = false"
    );
    expect(closeCall.sql).toContain('loser."whatsappId" IS NOT NULL');
    expect(closeCall.sql).toContain('UPDATE "TicketTraking" tracking');
    expect(closeCall.sql).toContain(
      `UPDATE "Tickets" ticket SET status = 'closed'`
    );
    expect(closeCall.options).toEqual({
      replacements: { loserId: loser.id, winnerId: winner.id, companyId },
      transaction
    });

    const closeIndex = mockCalls.findIndex(entry =>
      entry.startsWith("query:WITH conflicting AS")
    );
    expect(closeIndex).toBeGreaterThan(-1);
    expect(closeIndex).toBeLessThan(mockCalls.indexOf("Ticket.update"));
    // No socket-emitting service runs for it inside the transaction.
    expect(UpdateTicketService).not.toHaveBeenCalled();
  });

  it("does not touch CampaignShipping (it references ContactListItems)", () => {
    expect(CampaignShipping.update).not.toHaveBeenCalled();
  });

  it("moves VoiceCalls and ProspeccaoLeads scoped by company", () => {
    [VoiceCall, ProspeccaoLead].forEach(model => {
      expect(model.update).toHaveBeenCalledWith(
        { contactId: winner.id },
        expect.objectContaining({
          where: { contactId: loser.id, companyId },
          transaction
        })
      );
    });
  });

  it("dedupes and moves GroupQueues", () => {
    const deleteCall = queryCalls().find(({ sql }) =>
      sql.startsWith('DELETE FROM "GroupQueues"')
    );

    expect(deleteCall.sql).toContain('winner."queueId" = loser."queueId"');
    expect(deleteCall.sql).toContain('loser."groupContactId" = :loserId');
    expect(deleteCall.options).toEqual({
      replacements: { loserId: loser.id, winnerId: winner.id, companyId },
      transaction
    });
    expect(GroupQueue.update).toHaveBeenCalledWith(
      { groupContactId: winner.id },
      expect.objectContaining({
        where: { groupContactId: loser.id, companyId },
        transaction
      })
    );
    const deleteIndex = mockCalls.findIndex(entry =>
      entry.startsWith('query:DELETE FROM "GroupQueues"')
    );

    expect(deleteIndex).toBeGreaterThan(-1);
    expect(deleteIndex).toBeLessThan(mockCalls.indexOf("GroupQueue.update"));
  });

  it.each([
    "ContactFieldHistories",
    "TicketNoteHistories",
    "SgaBillingDeliveries",
    "SgaContactLinks"
  ])("moves %s with parameterized replacements", table => {
    const updateCall = queryCalls().find(({ sql }) =>
      sql.startsWith(`UPDATE "${table}"`)
    );

    expect(updateCall.sql).toBe(
      `UPDATE "${table}" SET "contactId" = :winnerId WHERE "contactId" = :loserId AND "companyId" = :companyId`
    );
    expect(updateCall.options).toEqual({
      replacements: { loserId: loser.id, winnerId: winner.id, companyId },
      transaction
    });
  });

  it("moves history tables after the audited tables", () => {
    const historyIndex = mockCalls.findIndex(entry =>
      entry.startsWith('query:UPDATE "ContactFieldHistories"')
    );

    expect(historyIndex).toBeGreaterThan(-1);

    expect(historyIndex).toBeGreaterThan(
      mockCalls.indexOf("TicketNote.update")
    );
    expect(historyIndex).toBeGreaterThan(
      mockCalls.indexOf("ContactCustomField.update")
    );
  });

  it("destroys the loser last, inside the transaction", () => {
    expect(loser.destroy).toHaveBeenCalledWith({ transaction });
    expect(winner.destroy).not.toHaveBeenCalled();
    expect(mockCalls[mockCalls.length - 1]).toBe(`Contact#${loser.id}.destroy`);
  });

  it("passes the transaction to every raw query", () => {
    queryCalls().forEach(({ options }) => {
      expect(options).toEqual(expect.objectContaining({ transaction }));
    });
  });
});
