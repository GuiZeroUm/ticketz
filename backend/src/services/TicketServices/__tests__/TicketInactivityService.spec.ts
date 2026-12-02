import { Op } from "sequelize";
import Company from "../../../models/Company";
import Message from "../../../models/Message";
import Ticket from "../../../models/Ticket";
import { getWbot } from "../../../libs/wbot";
import SendWhatsAppMessage from "../../WbotServices/SendWhatsAppMessage";
import GetTicketServiceWindowService from "../TicketServiceWindowService";
import UpdateTicketService from "../UpdateTicketService";
import { GetInactivityConfig } from "../TicketInactivitySettingsService";
import {
  clearAutomaticOutbound,
  markAutomaticOutbound
} from "../TicketInactivityTracking";
import TicketInactivityService, {
  INACTIVITY_MAX_WARNINGS_PER_RUN,
  INACTIVITY_MAX_WARNINGS_PER_UNOFFICIAL_CONNECTION_PER_RUN,
  INACTIVITY_WARNING_MAX_LATENESS_MINUTES,
  processCompanyInactivity
} from "../TicketInactivityService";

jest.mock("../../../models/Company");
jest.mock("../../../models/Message");
jest.mock("../../../models/Ticket");
jest.mock("../../../models/Contact");
jest.mock("../../../models/Whatsapp");
jest.mock("../../../libs/wbot", () => ({ getWbot: jest.fn() }));
jest.mock("../../WbotServices/SendWhatsAppMessage", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../TicketServiceWindowService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../UpdateTicketService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../TicketInactivityTracking", () => ({
  markAutomaticOutbound: jest.fn(),
  clearAutomaticOutbound: jest.fn()
}));
jest.mock("../../SettingServices/UpdateSettingService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../TicketInactivityFeatureService", () => ({
  isInactivityAutomationAvailable: jest.fn()
}));
jest.mock("../../../helpers/CheckSettings", () => ({
  GetCompanySetting: jest.fn()
}));
jest.mock("../TicketInactivitySettingsService", () => {
  const actual = jest.requireActual("../TicketInactivitySettingsService");
  return {
    ...actual,
    GetInactivityConfig: jest.fn()
  };
});
jest.mock("../../../utils/logger", () => ({
  logger: {
    trace: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  }
}));

const NOW = new Date("2026-06-01T12:00:00.000Z");
const minutesAgo = (minutes: number) =>
  new Date(NOW.getTime() - minutes * 60 * 1000);

const config = {
  enabled: true,
  warningMessage: "Olá, você ainda está aí?",
  warningMinutes: 30,
  closeMinutes: 60
};

const baileysConnection = {
  id: 3,
  status: "CONNECTED",
  apiMode: "baileys"
};
const officialConnection = {
  id: 4,
  status: "CONNECTED",
  apiMode: "official"
};

let nextId = 100;
const fakeTicket = (overrides: Record<string, unknown> = {}) =>
  ({
    id: (nextId += 1),
    companyId: 1,
    status: "open",
    isGroup: false,
    queueId: 2,
    userId: 5,
    lastInboundAt: minutesAgo(700),
    lastOutboundAt: minutesAgo(31),
    inactivityWarningSentAt: null,
    contact: { id: 9, isGroup: false, number: "5500000000001" },
    whatsapp: baileysConnection,
    ...overrides
  }) as unknown as Ticket;

const findTickets = Ticket.findAll as jest.Mock;
const claimTicket = Ticket.update as jest.Mock;
const findLastMessage = Message.findOne as jest.Mock;
const send = SendWhatsAppMessage as jest.Mock;
const closeTicket = UpdateTicketService as jest.Mock;
const serviceWindow = GetTicketServiceWindowService as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  (GetInactivityConfig as jest.Mock).mockResolvedValue(config);
  (getWbot as jest.Mock).mockReturnValue({ id: 3 });
  findLastMessage.mockResolvedValue({ id: "m1", fromMe: true });
  claimTicket.mockResolvedValue([1]);
  send.mockResolvedValue({});
  closeTicket.mockResolvedValue({});
  serviceWindow.mockResolvedValue({ open: true });
});

describe("company flag", () => {
  it("only reads companies whose super admin flag is on", async () => {
    (Company.findAll as jest.Mock).mockResolvedValue([]);

    await TicketInactivityService({ companyWhere: { id: 1 }, now: NOW });

    expect(Company.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 1, inactivityAutomationEnabled: true }
      })
    );
    expect(findTickets).not.toHaveBeenCalled();
  });

  it("processes the companies that have the flag on", async () => {
    (Company.findAll as jest.Mock).mockResolvedValue([{ id: 1 }]);
    findTickets.mockResolvedValue([fakeTicket()]);

    const [result] = await TicketInactivityService({ now: NOW });

    expect(result).toMatchObject({ companyId: 1, warned: 1 });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("does nothing when the company left the automation off", async () => {
    (GetInactivityConfig as jest.Mock).mockResolvedValue({
      ...config,
      enabled: false
    });

    const result = await processCompanyInactivity(1, NOW);

    expect(findTickets).not.toHaveBeenCalled();
    expect(result.warned + result.closed).toBe(0);
  });

  it("refuses a stored config whose close time is not after the warning", async () => {
    (GetInactivityConfig as jest.Mock).mockResolvedValue({
      ...config,
      warningMinutes: 60,
      closeMinutes: 60
    });

    await processCompanyInactivity(1, NOW);

    expect(findTickets).not.toHaveBeenCalled();
  });

  it("keeps processing the other companies when one fails", async () => {
    (Company.findAll as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }]);
    findTickets
      .mockRejectedValueOnce(new Error("db down"))
      .mockResolvedValueOnce([fakeTicket({ companyId: 2 })]);

    const results = await TicketInactivityService({ now: NOW });

    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({ companyId: 2, warned: 1 });
  });
});

describe("candidate query", () => {
  it("asks only for open individual tickets silent past the warning time", async () => {
    findTickets.mockResolvedValue([]);

    await processCompanyInactivity(1, NOW);

    const { where } = findTickets.mock.calls[0][0];
    expect(where.companyId).toBe(1);
    expect(where.status).toBe("open");
    expect(where.isGroup).toBe(false);
    expect(where.lastOutboundAt[Op.lte]).toEqual(minutesAgo(30));
  });
});

describe("warning", () => {
  it("sends the warning once and claims the cycle before sending", async () => {
    const ticket = fakeTicket();
    findTickets.mockResolvedValue([ticket]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result.warned).toBe(1);
    expect(claimTicket).toHaveBeenCalledWith(
      { inactivityWarningSentAt: NOW },
      expect.objectContaining({
        where: expect.objectContaining({
          id: ticket.id,
          status: "open",
          inactivityWarningSentAt: null
        })
      })
    );
    expect(send).toHaveBeenCalledWith({
      body: config.warningMessage,
      ticket
    });
    expect(claimTicket.mock.invocationCallOrder[0]).toBeLessThan(
      send.mock.invocationCallOrder[0]
    );
    expect(markAutomaticOutbound).toHaveBeenCalledWith(ticket.id);
    expect(clearAutomaticOutbound).toHaveBeenCalledWith(ticket.id);
    expect(closeTicket).not.toHaveBeenCalled();
  });

  it("does not warn again in the same cycle (no loop)", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({
        lastOutboundAt: minutesAgo(33),
        inactivityWarningSentAt: minutesAgo(2)
      })
    ]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result.skipped).toBe(1);
    expect(send).not.toHaveBeenCalled();
  });

  it("skips when another run already claimed the cycle", async () => {
    findTickets.mockResolvedValue([fakeTicket()]);
    claimTicket.mockResolvedValue([0]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result.skipped).toBe(1);
    expect(send).not.toHaveBeenCalled();
  });

  it("does not warn before the warning time", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({ lastOutboundAt: minutesAgo(29) })
    ]);

    await processCompanyInactivity(1, NOW);

    expect(send).not.toHaveBeenCalled();
    expect(closeTicket).not.toHaveBeenCalled();
  });

  it("clears the automatic marker even when the send fails", async () => {
    const ticket = fakeTicket();
    findTickets.mockResolvedValue([ticket]);
    send.mockRejectedValue(new Error("ERR_SENDING_WAPP_MSG"));

    const result = await processCompanyInactivity(1, NOW);

    expect(result.failed).toBe(1);
    expect(clearAutomaticOutbound).toHaveBeenCalledWith(ticket.id);
  });
});

describe("close", () => {
  it("closes with justClose after the close time", async () => {
    const ticket = fakeTicket({
      lastOutboundAt: minutesAgo(61),
      inactivityWarningSentAt: minutesAgo(30)
    });
    findTickets.mockResolvedValue([ticket]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result.closed).toBe(1);
    expect(closeTicket).toHaveBeenCalledWith({
      ticketId: ticket.id,
      ticketData: { status: "closed", justClose: true },
      companyId: 1
    });
    expect(send).not.toHaveBeenCalled();
  });
});

describe("Meta official mode", () => {
  it("sends the warning while the 24h window is open", async () => {
    const ticket = fakeTicket({ whatsapp: officialConnection });
    findTickets.mockResolvedValue([ticket]);
    serviceWindow.mockResolvedValue({ open: true });

    await processCompanyInactivity(1, NOW);

    expect(serviceWindow).toHaveBeenCalledWith(ticket);
    expect(send).toHaveBeenCalledTimes(1);
    expect(getWbot).not.toHaveBeenCalled();
  });

  it("does not send free text when the window is closed", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({ whatsapp: officialConnection })
    ]);
    serviceWindow.mockResolvedValue({ open: false });

    const result = await processCompanyInactivity(1, NOW);

    expect(result.skipped).toBe(1);
    expect(send).not.toHaveBeenCalled();
    expect(claimTicket).not.toHaveBeenCalled();
  });

  it("still closes at the close time with the window closed", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({
        whatsapp: officialConnection,
        lastOutboundAt: minutesAgo(65)
      })
    ]);
    serviceWindow.mockResolvedValue({ open: false });

    const result = await processCompanyInactivity(1, NOW);

    expect(result.closed).toBe(1);
    expect(closeTicket).toHaveBeenCalledWith(
      expect.objectContaining({
        ticketData: { status: "closed", justClose: true }
      })
    );
    expect(send).not.toHaveBeenCalled();
  });
});

describe("unofficial mode guards", () => {
  it.each([
    ["ticket flagged as group", { isGroup: true }],
    [
      "group contact",
      { contact: { id: 9, isGroup: true, number: "5500000000001" } }
    ],
    [
      "@g.us address",
      { contact: { id: 9, isGroup: false, number: "120363000000000@g.us" } }
    ]
  ])("ignores a %s", async (_label, overrides) => {
    findTickets.mockResolvedValue([fakeTicket({ ...overrides })]);
    findTickets.mockResolvedValueOnce([
      fakeTicket({ ...overrides, lastOutboundAt: minutesAgo(90) })
    ]);

    await processCompanyInactivity(1, NOW);
    await processCompanyInactivity(1, NOW);

    expect(send).not.toHaveBeenCalled();
    expect(closeTicket).not.toHaveBeenCalled();
  });

  it.each(["pending", "closed"])(
    "ignores tickets with status %s",
    async status => {
      findTickets.mockResolvedValue([
        fakeTicket({ status }),
        fakeTicket({ status, lastOutboundAt: minutesAgo(90) })
      ]);

      await processCompanyInactivity(1, NOW);

      expect(send).not.toHaveBeenCalled();
      expect(closeTicket).not.toHaveBeenCalled();
    }
  );

  it("ignores tickets whose last message came from the customer", async () => {
    findTickets.mockResolvedValue([
      fakeTicket(),
      fakeTicket({ lastOutboundAt: minutesAgo(90) })
    ]);
    findLastMessage.mockResolvedValue({ id: "m2", fromMe: false });

    await processCompanyInactivity(1, NOW);

    expect(send).not.toHaveBeenCalled();
    expect(closeTicket).not.toHaveBeenCalled();
  });

  it("ignores tickets with a customer message after the last outbound", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({ lastInboundAt: minutesAgo(20) })
    ]);

    await processCompanyInactivity(1, NOW);

    expect(findLastMessage).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("skips a disconnected connection without throwing", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({
        whatsapp: { ...baileysConnection, status: "DISCONNECTED" }
      }),
      fakeTicket({ whatsapp: null })
    ]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result).toMatchObject({ skipped: 2, failed: 0 });
    expect(send).not.toHaveBeenCalled();
  });

  it("skips a connection without a live session without throwing", async () => {
    findTickets.mockResolvedValue([fakeTicket()]);
    (getWbot as jest.Mock).mockImplementation(() => {
      throw new Error("ERR_WAPP_NOT_INITIALIZED");
    });

    const result = await processCompanyInactivity(1, NOW);

    expect(result).toMatchObject({ skipped: 1, failed: 0 });
    expect(send).not.toHaveBeenCalled();
  });
});

describe("anti-burst", () => {
  it(`sends at most ${INACTIVITY_MAX_WARNINGS_PER_RUN} warnings per run`, async () => {
    findTickets.mockResolvedValue(
      Array.from({ length: INACTIVITY_MAX_WARNINGS_PER_RUN + 5 }, () =>
        fakeTicket({ whatsapp: officialConnection })
      )
    );

    const result = await processCompanyInactivity(1, NOW);

    expect(send).toHaveBeenCalledTimes(INACTIVITY_MAX_WARNINGS_PER_RUN);
    expect(result).toMatchObject({
      warned: INACTIVITY_MAX_WARNINGS_PER_RUN,
      skipped: 5
    });
  });

  it(`sends at most ${INACTIVITY_MAX_WARNINGS_PER_UNOFFICIAL_CONNECTION_PER_RUN} warnings per unofficial connection per run`, async () => {
    findTickets.mockResolvedValue(
      Array.from({ length: 7 }, () => fakeTicket())
    );

    const result = await processCompanyInactivity(1, NOW);

    expect(INACTIVITY_MAX_WARNINGS_PER_UNOFFICIAL_CONNECTION_PER_RUN).toBe(5);
    expect(send).toHaveBeenCalledTimes(5);
    expect(result).toMatchObject({ warned: 5, skipped: 2 });
    // The leftovers were not claimed: they can still be warned next run.
    expect(claimTicket).toHaveBeenCalledTimes(5);
  });

  it("counts the unofficial cap per connection, not per company", async () => {
    const otherBaileys = { ...baileysConnection, id: 7 };
    findTickets.mockResolvedValue([
      ...Array.from({ length: 7 }, () => fakeTicket()),
      ...Array.from({ length: 7 }, () => fakeTicket({ whatsapp: otherBaileys }))
    ]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result).toMatchObject({ warned: 10, skipped: 4 });
  });

  it("does not apply the unofficial cap to official connections", async () => {
    findTickets.mockResolvedValue(
      Array.from({ length: 7 }, () =>
        fakeTicket({ whatsapp: officialConnection })
      )
    );

    const result = await processCompanyInactivity(1, NOW);

    expect(result).toMatchObject({ warned: 7, skipped: 0 });
    expect(send).toHaveBeenCalledTimes(7);
  });

  it("does not warn silences far past the warning time", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({
        lastOutboundAt: minutesAgo(
          30 + INACTIVITY_WARNING_MAX_LATENESS_MINUTES + 1
        )
      })
    ]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result.skipped).toBe(1);
    expect(send).not.toHaveBeenCalled();
  });

  it("warns at the edge of the strict window", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({
        lastOutboundAt: minutesAgo(30 + INACTIVITY_WARNING_MAX_LATENESS_MINUTES)
      })
    ]);

    await processCompanyInactivity(1, NOW);

    expect(send).toHaveBeenCalledTimes(1);
  });

  it("closes without warning when the silence already passed the close time", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({ lastOutboundAt: minutesAgo(600) })
    ]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result.closed).toBe(1);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("bot disabled and chatbot", () => {
  it("does not warn nor close a contact with the bot disabled", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({
        contact: {
          id: 9,
          isGroup: false,
          number: "5500000000001",
          disableBot: true
        }
      }),
      fakeTicket({
        lastOutboundAt: minutesAgo(90),
        contact: {
          id: 9,
          isGroup: false,
          number: "5500000000001",
          disableBot: true
        }
      })
    ]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result).toMatchObject({ skipped: 2, warned: 0, closed: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(claimTicket).not.toHaveBeenCalled();
    expect(closeTicket).not.toHaveBeenCalled();
  });

  it("does not warn nor close a ticket being served by the chatbot", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({ chatbot: true }),
      fakeTicket({ chatbot: true, lastOutboundAt: minutesAgo(90) })
    ]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result).toMatchObject({ skipped: 2, warned: 0, closed: 0 });
    expect(send).not.toHaveBeenCalled();
    expect(claimTicket).not.toHaveBeenCalled();
    expect(closeTicket).not.toHaveBeenCalled();
  });

  it("still warns a contact with the bot enabled outside the chatbot", async () => {
    findTickets.mockResolvedValue([
      fakeTicket({
        chatbot: false,
        contact: {
          id: 9,
          isGroup: false,
          number: "5500000000001",
          disableBot: false
        }
      })
    ]);

    const result = await processCompanyInactivity(1, NOW);

    expect(result.warned).toBe(1);
  });
});

describe("isolation", () => {
  it("an error in one ticket does not stop the others", async () => {
    const broken = fakeTicket({ lastOutboundAt: minutesAgo(90) });
    const healthy = fakeTicket();
    findTickets.mockResolvedValue([broken, healthy]);
    closeTicket.mockRejectedValueOnce(new Error("boom"));

    const result = await processCompanyInactivity(1, NOW);

    expect(result).toMatchObject({ failed: 1, warned: 1 });
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ ticket: healthy })
    );
  });
});
