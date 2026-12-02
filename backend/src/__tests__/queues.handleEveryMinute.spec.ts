import Company from "../models/Company";
import Ticket from "../models/Ticket";
import TicketTraking from "../models/TicketTraking";
import McpAudit from "../models/McpAudit";
import UpdateTicketService from "../services/TicketServices/UpdateTicketService";
import TicketInactivityService from "../services/TicketServices/TicketInactivityService";
import { GetCompanySetting } from "../helpers/CheckSettings";
import { logger } from "../utils/logger";
import { handleEveryMinute, handleTicketTimeouts } from "../queues";

// Keep the module load free of Redis, cron and WhatsApp sessions.
jest.mock("bull");
jest.mock("cron");
jest.mock("../services/WbotServices/wbotMessageListener", () => ({
  handleMessage: jest.fn()
}));
jest.mock("../libs/wbot", () => ({ getWbot: jest.fn() }));
jest.mock("../services/MetaWhatsAppServices/MetaWbotAdapter", () => ({
  buildMetaWbot: jest.fn()
}));
jest.mock("../queues/campaign", () => ({ startCampaignQueues: jest.fn() }));
jest.mock("../queues/prospeccao", () => ({
  startProspeccaoQueue: jest.fn()
}));
jest.mock("../queues/whatsappStatus", () => ({
  startWhatsappStatusQueue: jest.fn()
}));
jest.mock("../services/TicketServices/UpdateTicketService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../services/TicketServices/TicketInactivityService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../helpers/CheckSettings", () => ({
  GetCompanySetting: jest.fn(),
  clearCompanySettingCache: jest.fn()
}));
jest.mock("../helpers/tenantRuntime", () => ({
  isDedicatedRuntime: () => false,
  runtimeCompanyWhere: () => ({}),
  runtimeOwnsCompany: () => true,
  runtimeQueueOptions: () => ({})
}));
jest.mock("../utils/logger", () => ({
  logger: {
    trace: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  }
}));

const updateTicket = UpdateTicketService as jest.Mock;
const setting = GetCompanySetting as jest.Mock;
const ticketInactivity = TicketInactivityService as jest.Mock;

const job = () => ({ opts: { prevMillis: Date.now() } }) as never;

beforeEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
  jest.spyOn(TicketTraking, "findAll").mockResolvedValue([]);
  jest.spyOn(McpAudit, "destroy").mockResolvedValue(0);
  ticketInactivity.mockResolvedValue(undefined);
});

it("keeps processing the remaining tickets when one ticket update fails", async () => {
  jest
    .spyOn(Company, "findAll")
    .mockResolvedValue([{ id: 1 }] as unknown as Company[]);
  // Only openTicketTimeout is configured for the company.
  setting.mockImplementation(async (_companyId, key, fallback) =>
    key === "openTicketTimeout" ? "10" : fallback
  );
  jest.spyOn(Ticket, "findAll").mockResolvedValue([
    { id: 11, queueId: null, userId: 3 },
    { id: 12, queueId: null, userId: 4 }
  ] as unknown as Ticket[]);
  updateTicket
    .mockRejectedValueOnce(new Error("boom"))
    .mockResolvedValueOnce({});

  await expect(handleTicketTimeouts()).resolves.toBeUndefined();

  expect(updateTicket).toHaveBeenCalledTimes(2);
  expect(updateTicket.mock.calls[1][0]).toMatchObject({ ticketId: 12 });
  expect(logger.error).toHaveBeenCalledWith(
    expect.objectContaining({ companyId: 1, ticketId: 11, message: "boom" }),
    expect.any(String)
  );
});

it("keeps processing the remaining companies when one company fails", async () => {
  jest
    .spyOn(Company, "findAll")
    .mockResolvedValue([{ id: 1 }, { id: 2 }] as unknown as Company[]);
  setting.mockImplementation(async (companyId, key, fallback) => {
    if (companyId === 1) throw new Error("bad settings");
    return key === "openTicketTimeout" ? "10" : fallback;
  });
  jest
    .spyOn(Ticket, "findAll")
    .mockResolvedValue([
      { id: 21, queueId: null, userId: null }
    ] as unknown as Ticket[]);
  updateTicket.mockResolvedValue({});

  await handleTicketTimeouts();

  expect(updateTicket).toHaveBeenCalledTimes(1);
  expect(updateTicket.mock.calls[0][0]).toMatchObject({
    ticketId: 21,
    companyId: 2
  });
  expect(logger.error).toHaveBeenCalledWith(
    expect.objectContaining({ companyId: 1, message: "bad settings" }),
    expect.any(String)
  );
});

it("runs the remaining minute steps when an earlier step fails", async () => {
  (McpAudit.destroy as jest.Mock).mockRejectedValue(new Error("audit down"));
  const companies = jest
    .spyOn(Company, "findAll")
    .mockResolvedValue([] as unknown as Company[]);

  await handleEveryMinute(job());

  expect(TicketTraking.findAll).toHaveBeenCalled();
  expect(companies).toHaveBeenCalled();
  expect(logger.error).toHaveBeenCalledWith(
    expect.objectContaining({
      step: "handleMcpAuditRetention",
      message: "audit down"
    }),
    expect.any(String)
  );
});

it("still runs the inactivity automation when every other step fails", async () => {
  (McpAudit.destroy as jest.Mock).mockRejectedValue(new Error("audit down"));
  (TicketTraking.findAll as jest.Mock).mockRejectedValue(
    new Error("ratings down")
  );
  jest.spyOn(Company, "findAll").mockRejectedValue(new Error("db down"));

  await expect(handleEveryMinute(job())).resolves.toBeUndefined();

  expect(ticketInactivity).toHaveBeenCalledTimes(1);
  expect(ticketInactivity).toHaveBeenCalledWith({ companyWhere: {} });
});

it("isolates an inactivity automation failure from the minute job", async () => {
  jest.spyOn(Company, "findAll").mockResolvedValue([] as unknown as Company[]);
  ticketInactivity.mockRejectedValue(new Error("inactivity down"));

  await expect(handleEveryMinute(job())).resolves.toBeUndefined();

  expect(TicketTraking.findAll).toHaveBeenCalled();
  expect(Company.findAll).toHaveBeenCalled();
  expect(logger.error).toHaveBeenCalledWith(
    { message: "inactivity down" },
    "handleTicketInactivity: error received"
  );
});
