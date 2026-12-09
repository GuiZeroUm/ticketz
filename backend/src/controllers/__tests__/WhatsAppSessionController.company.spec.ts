/* eslint-disable @typescript-eslint/no-explicit-any */
import WhatsAppSessionController from "../WhatsAppSessionController";
import ShowWhatsAppService from "../../services/WhatsappService/ShowWhatsAppService";
import { StartWhatsAppSession } from "../../services/WbotServices/StartWhatsAppSession";
import Whatsapp from "../../models/Whatsapp";

jest.mock("../../services/WhatsappService/ShowWhatsAppService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WhatsappService/AssociateWhatsappQueue", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WhatsappService/SocketSendWhatsappUpdate", () => ({
  sendWhatsappUpdate: jest.fn()
}));
jest.mock("../../services/WbotServices/StartWhatsAppSession", () => ({
  StartWhatsAppSession: jest.fn()
}));
jest.mock("../../services/WbotServices/ImportWhatsAppSessionService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WbotServices/BuildCaptureExtensionService", () => ({
  startBuildCaptureExtension: jest.fn()
}));
jest.mock(
  "../../services/MetaWhatsAppServices/SubscribeWabaWebhookService",
  () => ({ UnsubscribeWabaWebhookService: jest.fn() })
);
jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../../models/BaileysKeys", () => ({
  __esModule: true,
  default: { destroy: jest.fn() }
}));
jest.mock("../../libs/socket", () => ({ getIO: jest.fn() }));
jest.mock("../../libs/wbot", () => ({
  getWbot: jest.fn(),
  removeWbot: jest.fn()
}));

const COMPANY_A = 1;
const COMPANY_B = 2;

const showMock = ShowWhatsAppService as jest.Mock;

const buildRecord = (companyId: number, apiMode = "baileys") => {
  const record: any = {
    id: 20,
    companyId,
    channel: "whatsapp",
    apiMode
  };
  record.update = jest.fn().mockResolvedValue(record);
  return record;
};

const response = () => {
  const res: any = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
};

const asAdminOfA = (whatsappId: string) =>
  ({
    params: { whatsappId },
    body: {},
    query: {},
    user: { id: "5", companyId: COMPANY_A, profile: "admin", isSuper: false }
  }) as any;

describe("WhatsAppSessionController.update restringe a empresa do usuario", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (Whatsapp.findOne as jest.Mock).mockResolvedValue(null);
  });

  it("conexao de empresa diferente retorna 404 sem iniciar sessao", async () => {
    const record = buildRecord(COMPANY_B);
    showMock.mockResolvedValue(record);

    await expect(
      WhatsAppSessionController.update(asAdminOfA("20"), response())
    ).rejects.toMatchObject({ message: "ERR_NO_WAPP_FOUND", statusCode: 404 });

    expect(record.update).not.toHaveBeenCalled();
    expect(StartWhatsAppSession).not.toHaveBeenCalled();
  });

  it("conexao oficial de empresa diferente tambem retorna 404", async () => {
    const record = buildRecord(COMPANY_B, "official");
    showMock.mockResolvedValue(record);

    await expect(
      WhatsAppSessionController.update(asAdminOfA("20"), response())
    ).rejects.toMatchObject({ message: "ERR_NO_WAPP_FOUND", statusCode: 404 });

    expect(record.update).not.toHaveBeenCalled();
    expect(StartWhatsAppSession).not.toHaveBeenCalled();
  });

  it("conexao inexistente retorna 404", async () => {
    showMock.mockResolvedValue(null);

    await expect(
      WhatsAppSessionController.update(asAdminOfA("99"), response())
    ).rejects.toMatchObject({ message: "ERR_NO_WAPP_FOUND", statusCode: 404 });

    expect(StartWhatsAppSession).not.toHaveBeenCalled();
  });

  it("conexao da propria empresa reinicia a sessao", async () => {
    const record = buildRecord(COMPANY_A);
    showMock.mockResolvedValue(record);
    const res = response();

    await WhatsAppSessionController.update(asAdminOfA("20"), res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(record.update).toHaveBeenCalledTimes(1);
    expect(record.update.mock.calls[0][0]).toMatchObject({ session: "" });
    expect(record.update.mock.calls[0][0]).not.toHaveProperty("companyId");
    expect(StartWhatsAppSession).toHaveBeenCalledWith(record, COMPANY_A);
  });

  it("conexao oficial da propria empresa mantem o 400", async () => {
    const record = buildRecord(COMPANY_A, "official");
    showMock.mockResolvedValue(record);

    await expect(
      WhatsAppSessionController.update(asAdminOfA("20"), response())
    ).rejects.toMatchObject({
      message: "ERR_WAPP_OFFICIAL_MODE_USE_META_CONNECT",
      statusCode: 400
    });

    expect(record.update).not.toHaveBeenCalled();
    expect(StartWhatsAppSession).not.toHaveBeenCalled();
  });
});
