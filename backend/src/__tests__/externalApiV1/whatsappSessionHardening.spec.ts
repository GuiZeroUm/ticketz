/* eslint-disable @typescript-eslint/no-explicit-any */
import { show, update } from "../../controllers/WhatsAppController";
import ShowWhatsAppService from "../../services/WhatsappService/ShowWhatsAppService";
import UpdateWhatsAppService from "../../services/WhatsappService/UpdateWhatsAppService";
import sanitizeWhatsapp from "../../helpers/sanitizeWhatsapp";

jest.mock("../../services/WhatsappService/ShowWhatsAppService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WhatsappService/UpdateWhatsAppService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WhatsappService/SocketSendWhatsappUpdate", () => ({
  sendWhatsappUpdate: jest.fn()
}));
jest.mock("../../libs/socket", () => ({ getIO: jest.fn() }));
jest.mock("../../libs/wbot", () => ({ removeWbot: jest.fn() }));
jest.mock("../../libs/cache", () => ({ cacheLayer: {} }));
jest.mock("../../services/BaileysServices/DeleteBaileysService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WbotServices/StartWhatsAppSession", () => ({
  StartWhatsAppSession: jest.fn()
}));
jest.mock(
  "../../services/MetaWhatsAppServices/SubscribeWabaWebhookService",
  () => ({ UnsubscribeWabaWebhookService: jest.fn() })
);

const record = {
  id: 7,
  companyId: 10,
  name: "Main",
  qrcode: "2@pairing",
  session: '{"creds":"secret"}',
  metaAccessToken: "EAAG-secret",
  facebookUserToken: "fb-secret",
  facebookPageUserId: "page-1",
  tokenMeta: "meta-secret",
  toJSON() {
    const rest = { ...(this as any) };
    delete rest.toJSON;
    return rest;
  }
};

const response = () => {
  const res: any = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
};

describe("WhatsAppController session hardening (GET /whatsapp/:id)", () => {
  beforeEach(() => jest.clearAllMocks());

  it.each([undefined, "1", "0"])(
    "never returns session or secrets (session=%s)",
    async session => {
      (ShowWhatsAppService as jest.Mock).mockResolvedValue(record);
      const res = response();
      await show(
        {
          params: { whatsappId: "7" },
          query: session === undefined ? {} : { session },
          user: { companyId: 10 }
        } as any,
        res
      );
      expect(ShowWhatsAppService).toHaveBeenCalledWith("7", {
        hideSession: true
      });
      const body = res.json.mock.calls[0][0];
      expect(body).not.toHaveProperty("session");
      expect(body).not.toHaveProperty("metaAccessToken");
      expect(body).not.toHaveProperty("facebookUserToken");
      expect(body).not.toHaveProperty("tokenMeta");
      // O QR continua disponivel para a tela de pareamento.
      expect(body.qrcode).toBe("2@pairing");
    }
  );

  it("still blocks other companies", async () => {
    (ShowWhatsAppService as jest.Mock).mockResolvedValue(record);
    await expect(
      show(
        {
          params: { whatsappId: "7" },
          query: {},
          user: { companyId: 11 }
        } as any,
        response()
      )
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("also sanitizes the PUT /whatsapp/:id response", async () => {
    (UpdateWhatsAppService as jest.Mock).mockResolvedValue({
      whatsapp: record,
      oldDefaultWhatsapp: null
    });
    const res = response();
    await update(
      { params: { whatsappId: "7" }, body: {}, user: { companyId: 10 } } as any,
      res
    );
    expect(res.json.mock.calls[0][0]).not.toHaveProperty("session");
  });

  it("sanitizeWhatsapp drops qrcode on request and handles null", () => {
    expect(sanitizeWhatsapp(record, { keepQrcode: false })).not.toHaveProperty(
      "qrcode"
    );
    expect(sanitizeWhatsapp(null)).toBeNull();
  });
});
