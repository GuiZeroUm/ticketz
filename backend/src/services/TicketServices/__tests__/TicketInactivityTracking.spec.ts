import Ticket from "../../../models/Ticket";
import {
  clearAutomaticOutbound,
  markAutomaticOutbound,
  recordTicketMessageActivity
} from "../TicketInactivityTracking";

jest.mock("../../../models/Ticket");
jest.mock("../../../utils/logger", () => ({
  logger: { debug: jest.fn(), warn: jest.fn(), error: jest.fn() }
}));

const update = Ticket.update as jest.Mock;
const at = new Date("2026-06-01T12:00:00.000Z");
const ticket = { id: 11, isGroup: false } as Ticket;

beforeEach(() => {
  jest.clearAllMocks();
  update.mockResolvedValue([1]);
  clearAutomaticOutbound(ticket.id);
});

it("a real customer message starts a new cycle", async () => {
  await recordTicketMessageActivity(ticket, false, at);

  expect(update).toHaveBeenCalledWith(
    { lastInboundAt: at, inactivityWarningSentAt: null },
    { where: { id: 11 }, silent: true }
  );
});

it("an agent message moves the reference without resetting the warning", async () => {
  await recordTicketMessageActivity(ticket, true, at);

  expect(update).toHaveBeenCalledWith(
    { lastOutboundAt: at },
    { where: { id: 11 }, silent: true }
  );
  expect(update.mock.calls[0][0]).not.toHaveProperty("inactivityWarningSentAt");
});

it("the automatic warning does not restart the cycle", async () => {
  markAutomaticOutbound(ticket.id);

  await recordTicketMessageActivity(ticket, true, at);
  expect(update).not.toHaveBeenCalled();

  // The marker is consumed once: the next agent message counts again.
  await recordTicketMessageActivity(ticket, true, at);
  expect(update).toHaveBeenCalledWith(
    { lastOutboundAt: at },
    expect.anything()
  );
});

it("the automatic marker never hides a customer message", async () => {
  markAutomaticOutbound(ticket.id);

  await recordTicketMessageActivity(ticket, false, at);

  expect(update).toHaveBeenCalledWith(
    { lastInboundAt: at, inactivityWarningSentAt: null },
    expect.anything()
  );
});

it("ignores group tickets", async () => {
  await recordTicketMessageActivity({ id: 12, isGroup: true } as Ticket, false);

  expect(update).not.toHaveBeenCalled();
});

it("never throws when the update fails", async () => {
  update.mockRejectedValue(new Error("db down"));

  await expect(
    recordTicketMessageActivity(ticket, false, at)
  ).resolves.toBeUndefined();
});
