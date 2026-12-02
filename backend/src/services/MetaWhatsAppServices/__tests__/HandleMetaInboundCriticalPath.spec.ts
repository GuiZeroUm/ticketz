import Whatsapp from "../../../models/Whatsapp";
import Message from "../../../models/Message";
import { getIO } from "../../../libs/socket";
import HandleMetaInboundMessageService from "../HandleMetaInboundMessageService";
import FindOrCreateTicketServiceMeta from "../../TicketServices/FindOrCreateTicketServiceMeta";
import CreateMessageService from "../../MessageServices/CreateMessageService";
import DownloadMetaMediaService from "../DownloadMetaMediaService";
import saveMediaToFile from "../../../helpers/saveMediaFile";
import HandleMetaInboundFlowService from "../HandleMetaInboundFlowService";
import FindOrCreateMetaContactService from "../FindOrCreateMetaContactService";

jest.mock("../FindOrCreateMetaContactService", () => jest.fn());
jest.mock("../../TicketServices/FindOrCreateTicketServiceMeta", () =>
  jest.fn()
);
jest.mock("../../MessageServices/CreateMessageService", () => jest.fn());
jest.mock("../DownloadMetaMediaService", () => jest.fn());
jest.mock("../../../helpers/saveMediaFile", () => jest.fn());
jest.mock("../HandleMetaInboundFlowService", () => ({
  __esModule: true,
  default: jest.fn(),
  captureMetaRating: jest.fn().mockResolvedValue(false)
}));
jest.mock("../../../models/Message", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../../../libs/socket", () => ({ getIO: jest.fn() }));
jest.mock("../../../utils/logger", () => ({
  logger: {
    trace: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  }
}));

const createContact = FindOrCreateMetaContactService as jest.Mock;
const findTicket = FindOrCreateTicketServiceMeta as jest.Mock;
const createMessage = CreateMessageService as jest.Mock;
const downloadMedia = DownloadMetaMediaService as jest.Mock;
const saveMedia = saveMediaToFile as jest.Mock;
const handleFlow = HandleMetaInboundFlowService as jest.Mock;
const findMessage = Message.findOne as jest.Mock;

const whatsapp = { id: 16, companyId: 9 } as Whatsapp;
let ticket: { id: number; status: string; update: jest.Mock };

const inbound = (message: Record<string, unknown>) =>
  HandleMetaInboundMessageService(whatsapp, undefined, {
    id: "wamid.1",
    from: "5568999999999",
    timestamp: "1789000000",
    ...message
  } as never);

const savedMessage = () =>
  createMessage.mock.calls[0][0].messageData as {
    body: string;
    mediaType?: string;
    mediaUrl?: string;
    dataJson: string;
  };

const audio = {
  type: "audio",
  audio: { id: "media.1", mime_type: "audio/ogg; codecs=opus" }
};

describe("HandleMetaInboundMessageService critical path", () => {
  const previousTimeout = process.env.META_MEDIA_INLINE_TIMEOUT_MS;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.META_MEDIA_INLINE_TIMEOUT_MS = "20";
    ticket = { id: 55, status: "closed", update: jest.fn() };
    createContact.mockResolvedValue({ id: 42 });
    findTicket.mockResolvedValue({ ticket, justCreated: false });
    downloadMedia.mockResolvedValue({
      content: Buffer.from("x"),
      mimetype: "audio/ogg"
    });
    saveMedia.mockResolvedValue("55/audio.oga");
  });

  afterAll(() => {
    process.env.META_MEDIA_INLINE_TIMEOUT_MS = previousTimeout;
  });

  it("updates the ticket preview before the message socket event", async () => {
    await inbound({ type: "text", text: { body: "oi" } });

    expect(ticket.update).toHaveBeenCalledWith({
      lastMessage: "oi",
      status: "pending"
    });
    expect(ticket.update.mock.invocationCallOrder[0]).toBeLessThan(
      createMessage.mock.invocationCallOrder[0]
    );
    expect(handleFlow).toHaveBeenCalled();
  });

  it("keeps the attachment inline when the download is fast", async () => {
    await inbound(audio);

    expect(savedMessage()).toMatchObject({
      body: "",
      mediaType: "audio",
      mediaUrl: "55/audio.oga"
    });
    expect(ticket.update.mock.invocationCallOrder[0]).toBeLessThan(
      createMessage.mock.invocationCallOrder[0]
    );
  });

  it("persists the message even when the media download fails", async () => {
    downloadMedia.mockRejectedValue(
      new Error("ERR_META_MEDIA_DOWNLOAD_FAILED")
    );

    await expect(
      inbound({
        type: "image",
        image: { id: "media.2", mime_type: "image/jpeg", caption: "segue" }
      })
    ).resolves.toBeUndefined();

    expect(createMessage).toHaveBeenCalledTimes(1);
    expect(savedMessage().body).toBe("📎 Imagem\nsegue");
    expect(savedMessage().mediaType).toBeUndefined();
    expect(JSON.parse(savedMessage().dataJson).mediaUnavailable).toBe(true);
    expect(ticket.update).toHaveBeenCalledWith(
      expect.objectContaining({ lastMessage: "📎 Imagem" })
    );
    expect(handleFlow).toHaveBeenCalled();
  });

  it("does not wait for a slow download and attaches it once it arrives", async () => {
    let finishDownload: (value: unknown) => void;
    downloadMedia.mockReturnValue(
      new Promise(resolve => {
        finishDownload = resolve;
      })
    );
    const stored = { id: "wamid.1", ticketId: 55, update: jest.fn() };
    findMessage.mockResolvedValue(stored);
    const emit = jest.fn();
    const to = jest.fn(() => ({ emit }));
    (getIO as jest.Mock).mockReturnValue({ to });

    await inbound(audio);

    // Persisted without waiting for the download.
    expect(createMessage).toHaveBeenCalledTimes(1);
    expect(savedMessage().body).toBe("📎 Áudio");
    expect(savedMessage().mediaUrl).toBeUndefined();

    finishDownload({ content: Buffer.from("x"), mimetype: "audio/ogg" });
    await new Promise(resolve => setImmediate(resolve));
    await new Promise(resolve => setImmediate(resolve));

    expect(findMessage).toHaveBeenCalledWith({
      where: { id: "wamid.1", ticketId: 55, companyId: 9 }
    });
    expect(stored.update).toHaveBeenCalledWith(
      expect.objectContaining({
        body: "",
        mediaUrl: "55/audio.oga",
        mediaType: "audio"
      })
    );
    const lateDataJson = JSON.parse(stored.update.mock.calls[0][0].dataJson);
    expect(lateDataJson.mediaUnavailable).toBeUndefined();
    expect(lateDataJson.mimetype).toBe("audio/ogg");
    expect(to).toHaveBeenCalledWith("55");
    expect(emit).toHaveBeenCalledWith("company-9-appMessage", {
      action: "update",
      message: stored
    });
  });
});
