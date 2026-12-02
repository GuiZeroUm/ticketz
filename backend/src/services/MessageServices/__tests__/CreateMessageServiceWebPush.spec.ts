import Message from "../../../models/Message";
import { getIO } from "../../../libs/socket";
import { checkCompanyCompliant } from "../../../helpers/CheckCompanyCompliant";
import { usesOwnerTicketAccess } from "../../TicketServices/TicketAccessPolicy";
import NotifyNewMessageService from "../../PushNotificationServices/NotifyNewMessageService";
import { logger } from "../../../utils/logger";
import CreateMessageService from "../CreateMessageService";

jest.mock("../../../models/Message", () => ({
  __esModule: true,
  default: { count: jest.fn(), upsert: jest.fn(), findOne: jest.fn() }
}));
jest.mock("../../../models/Contact", () => ({ __esModule: true, default: {} }));
jest.mock("../../../models/OldMessage", () => ({
  __esModule: true,
  default: {}
}));
jest.mock("../../../models/Ticket", () => ({ __esModule: true, default: {} }));
jest.mock("../../../models/Whatsapp", () => ({
  __esModule: true,
  default: {}
}));
jest.mock("../../../models/GroupQueue", () => ({
  __esModule: true,
  default: { findAll: jest.fn() }
}));
jest.mock("../../../libs/socket", () => ({ getIO: jest.fn() }));
jest.mock("../../../helpers/CheckCompanyCompliant", () => ({
  checkCompanyCompliant: jest.fn()
}));
jest.mock("../../WhatsappGroupServices/GroupUnreadService", () => ({
  incrementGroupUnread: jest.fn()
}));
jest.mock("../../ContactServices/CreateOrUpdateContactService", () => ({
  emitContact: jest.fn()
}));
jest.mock("../../TicketServices/TicketAccessPolicy", () => ({
  usesOwnerTicketAccess: jest.fn()
}));
jest.mock("../../TicketServices/ClaimOnlyTicket", () => ({
  serializeClaimOnlyTicket: jest.fn()
}));
jest.mock("../../PushNotificationServices/NotifyNewMessageService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../../utils/logger", () => ({
  logger: { debug: jest.fn(), warn: jest.fn(), error: jest.fn() }
}));

const notify = NotifyNewMessageService as jest.Mock;
const emit = jest.fn();

const storedMessage = () => ({
  id: "msg-1",
  ticketId: 55,
  companyId: 9,
  queueId: null as number | null,
  body: "secret body",
  update: jest.fn(),
  ticket: {
    id: 55,
    contactId: 42,
    queueId: null as number | null,
    status: "pending",
    isGroup: false,
    contact: { update: jest.fn(), reload: jest.fn(), number: "5568999990000" }
  }
});

const run = () =>
  CreateMessageService({
    messageData: { id: "msg-1", ticketId: 55, body: "secret body" },
    companyId: 9
  });

beforeEach(() => {
  jest.clearAllMocks();
  (Message.count as jest.Mock).mockResolvedValue(0);
  (Message.findOne as jest.Mock).mockResolvedValue(storedMessage());
  (checkCompanyCompliant as jest.Mock).mockResolvedValue(true);
  (usesOwnerTicketAccess as jest.Mock).mockResolvedValue(false);
  const room = { to: jest.fn(), emit };
  room.to.mockReturnValue(room);
  (getIO as jest.Mock).mockReturnValue(room);
});

it("does not wait for a slow web push", async () => {
  notify.mockReturnValue(new Promise(() => undefined));

  await expect(run()).resolves.toMatchObject({ id: "msg-1" });

  expect(notify).toHaveBeenCalledTimes(1);
  expect(emit).toHaveBeenCalledWith(
    "company-9-appMessage",
    expect.objectContaining({ action: "create" })
  );
});

it("does not reject when the web push fails, and logs without PII", async () => {
  notify.mockRejectedValue(new Error("push provider down"));

  await expect(run()).resolves.toMatchObject({ id: "msg-1" });
  await new Promise(resolve => setImmediate(resolve));

  expect(logger.warn).toHaveBeenCalledWith(
    { ticket: 55, error: "push provider down" },
    "web push notification failed"
  );
  const logs = JSON.stringify((logger.warn as jest.Mock).mock.calls);
  expect(logs).not.toContain("secret body");
  expect(logs).not.toContain("5568999990000");
});
