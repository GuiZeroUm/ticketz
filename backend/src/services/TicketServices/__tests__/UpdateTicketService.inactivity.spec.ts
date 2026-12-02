import { GetCompanySetting } from "../../../helpers/CheckSettings";
import { getIO } from "../../../libs/socket";
import Ticket from "../../../models/Ticket";
import FindOrCreateATicketTrakingService from "../FindOrCreateATicketTrakingService";
import ShowTicketService from "../ShowTicketService";
import UpdateTicketService from "../UpdateTicketService";
import { processInactiveTicket } from "../TicketInactivityService";

jest.mock("../../../helpers/CheckContactOpenTickets");
jest.mock("../../../helpers/SetTicketMessagesAsRead");
jest.mock("../../../helpers/GetTicketWbot");
jest.mock("../../../helpers/CheckSettings");
jest.mock("../../../libs/socket");
jest.mock("../../../libs/wbot", () => ({ getWbot: jest.fn(() => ({})) }));
jest.mock("../../CounterServices/IncrementCounter");
jest.mock("../../WbotServices/SendWhatsAppMessage");
jest.mock("../../WbotServices/wbotMessageListener", () => ({
  startQueue: jest.fn(),
  verifyMessage: jest.fn()
}));
jest.mock("../FindOrCreateATicketTrakingService");
jest.mock("../ShowTicketService");

const showTicket = ShowTicketService as jest.MockedFunction<
  typeof ShowTicketService
>;
const findTracking = FindOrCreateATicketTrakingService as jest.MockedFunction<
  typeof FindOrCreateATicketTrakingService
>;
const getSetting = GetCompanySetting as jest.MockedFunction<
  typeof GetCompanySetting
>;

const NOW = new Date();
const minutesAgo = (minutes: number) =>
  new Date(NOW.getTime() - minutes * 60 * 1000);

const config = {
  enabled: true,
  warningMessage: "Olá, você ainda está aí?",
  warningMinutes: 30,
  closeMinutes: 60
};

const makeTicket = (data: Partial<Ticket>) => {
  const ticket = {
    id: 1,
    companyId: 10,
    contactId: 24,
    whatsappId: 6,
    queueId: 7,
    userId: null,
    status: "pending",
    channel: "whatsapp",
    chatbot: false,
    queueOptionId: null,
    isGroup: false,
    lastInboundAt: null,
    inactivityWarningSentAt: null,
    contact: {
      isGroup: false,
      disableBot: false,
      number: "5500000000001"
    },
    whatsapp: { id: 6, status: "CONNECTED", apiMode: "baileys" },
    user: null,
    update: jest.fn(),
    reload: jest.fn(),
    ...data
  } as unknown as Ticket & {
    update: jest.Mock;
    reload: jest.Mock;
  };

  ticket.update.mockImplementation(async values => {
    Object.assign(ticket, values);
    return ticket;
  });
  ticket.reload.mockImplementation(async () => ticket);
  return ticket;
};

beforeEach(() => {
  jest.clearAllMocks();
  const socket = { to: jest.fn(), emit: jest.fn() };
  socket.to.mockReturnValue(socket);
  (getIO as jest.MockedFunction<typeof getIO>).mockReturnValue(
    socket as unknown as ReturnType<typeof getIO>
  );
  findTracking.mockResolvedValue({
    startedAt: null,
    finishedAt: null,
    save: jest.fn()
  } as never);
  getSetting.mockImplementation(async (_companyId, _key, fallback) => fallback);
});

describe("pending → open resets the inactivity cycle", () => {
  it.each([
    ["past the warning time", 31],
    ["past the close time", 61]
  ])(
    "an accepted ticket silent in pending %s is not warned nor closed",
    async (_label, silentMinutes) => {
      const ticket = makeTicket({
        lastOutboundAt: minutesAgo(silentMinutes),
        inactivityWarningSentAt:
          silentMinutes > config.closeMinutes ? minutesAgo(5) : null
      });
      showTicket.mockResolvedValue(ticket);

      await UpdateTicketService({
        ticketData: { status: "open", userId: 5 },
        ticketId: ticket.id,
        companyId: 10,
        claimedFromPending: true
      });

      expect(ticket.update).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "open",
          lastOutboundAt: null,
          inactivityWarningSentAt: null
        })
      );

      // The next minute's run must leave the freshly accepted ticket alone.
      const outcome = await processInactiveTicket(
        ticket,
        config,
        { warningsLeft: 20 },
        new Date(NOW.getTime() + 60 * 1000)
      );
      expect(outcome).toBe("skipped");
    }
  );

  it("keeps the inactivity columns on a transfer that stays pending", async () => {
    const ticket = makeTicket({ lastOutboundAt: minutesAgo(31) });
    showTicket.mockResolvedValue(ticket);

    await UpdateTicketService({
      ticketData: { status: "pending" },
      ticketId: ticket.id,
      companyId: 10,
      dontRunChatbot: true
    });

    const values = ticket.update.mock.calls[0][0];
    expect(values).not.toHaveProperty("lastOutboundAt");
    expect(values).not.toHaveProperty("inactivityWarningSentAt");
  });

  it("keeps the inactivity columns when an open ticket stays open", async () => {
    const ticket = makeTicket({
      status: "open",
      userId: 5,
      lastOutboundAt: minutesAgo(31)
    });
    showTicket.mockResolvedValue(ticket);

    await UpdateTicketService({
      ticketData: { status: "open", userId: 5 },
      ticketId: ticket.id,
      companyId: 10,
      dontRunChatbot: true
    });

    const values = ticket.update.mock.calls[0][0];
    expect(values).not.toHaveProperty("lastOutboundAt");
  });
});
