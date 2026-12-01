import Message from "../../models/Message";
import { getIO } from "../../libs/socket";
import MarkMetaMessageAsReadService from "../../services/MetaWhatsAppServices/MarkMetaMessageAsReadService";
import SetTicketMessagesAsRead from "../../helpers/SetTicketMessagesAsRead";

jest.mock("../../models/Message", () => ({
  __esModule: true,
  default: { findOne: jest.fn(), findAll: jest.fn(), update: jest.fn() }
}));
jest.mock("../../libs/socket", () => ({ getIO: jest.fn() }));
jest.mock("../../helpers/GetTicketWbot", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock(
  "../../services/MetaWhatsAppServices/MarkMetaMessageAsReadService",
  () => ({ __esModule: true, default: jest.fn() })
);
jest.mock("../../utils/logger", () => ({
  logger: { warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
}));

const markRead = MarkMetaMessageAsReadService as jest.Mock;

const officialTicket = () =>
  ({
    id: 55,
    companyId: 9,
    status: "open",
    queueId: null,
    whatsapp: { id: 16, apiMode: "official" },
    update: jest.fn()
  }) as never;

beforeEach(() => {
  jest.clearAllMocks();
  (Message.findOne as jest.Mock).mockResolvedValue({ id: "wamid.newest" });
  const room = { to: jest.fn(), emit: jest.fn() };
  room.to.mockReturnValue(room);
  (getIO as jest.Mock).mockReturnValue(room);
});

it("does not wait for the Graph read receipt but still marks messages read in the database", async () => {
  markRead.mockReturnValue(new Promise(() => undefined));

  await expect(SetTicketMessagesAsRead(officialTicket())).resolves.toBe(
    undefined
  );

  expect(markRead).toHaveBeenCalledWith(
    expect.objectContaining({ id: 16 }),
    "wamid.newest"
  );
  expect(Message.update).toHaveBeenCalledWith(
    { read: true },
    { where: { ticketId: 55, read: false } }
  );
});

it("swallows an unexpected read receipt rejection", async () => {
  markRead.mockRejectedValue(new Error("unexpected"));

  await expect(SetTicketMessagesAsRead(officialTicket())).resolves.toBe(
    undefined
  );
  await new Promise(resolve => setImmediate(resolve));
  expect(Message.update).toHaveBeenCalled();
});
