/* eslint-disable @typescript-eslint/no-explicit-any */
import { show, update, remove } from "../WhatsAppController";
import ShowWhatsAppService from "../../services/WhatsappService/ShowWhatsAppService";
import AssociateWhatsappQueue from "../../services/WhatsappService/AssociateWhatsappQueue";
import DeleteWhatsAppService from "../../services/WhatsappService/DeleteWhatsAppService";
import { sendWhatsappUpdate } from "../../services/WhatsappService/SocketSendWhatsappUpdate";
import Whatsapp from "../../models/Whatsapp";

jest.mock("../../services/WhatsappService/ShowWhatsAppService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WhatsappService/AssociateWhatsappQueue", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WhatsappService/DeleteWhatsAppService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/WhatsappService/SocketSendWhatsappUpdate", () => ({
  sendWhatsappUpdate: jest.fn()
}));
jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({ to: jest.fn(() => ({ emit: jest.fn() })) }))
}));
jest.mock("../../libs/wbot", () => ({ removeWbot: jest.fn() }));
jest.mock("../../libs/cache", () => ({
  cacheLayer: { delFromPattern: jest.fn() }
}));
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

const COMPANY_A = 1;
const COMPANY_B = 2;

const showMock = ShowWhatsAppService as jest.Mock;
const findOneMock = Whatsapp.findOne as jest.Mock;

const buildRecord = (companyId: number) => {
  const record: any = {
    id: 20,
    companyId,
    name: "Conexao",
    channel: "whatsapp",
    apiMode: "baileys",
    $get: jest.fn().mockResolvedValue([]),
    toJSON() {
      const rest = { ...this };
      delete rest.toJSON;
      delete rest.update;
      delete rest.$get;
      return rest;
    }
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

const asAdminOfA = (params: any, body: any = {}, query: any = {}) =>
  ({
    params,
    body,
    query,
    user: { id: "5", companyId: COMPANY_A, profile: "admin", isSuper: false }
  }) as any;

describe("WhatsAppController restringe conexoes a empresa do usuario", () => {
  let oldDefault: any;

  beforeEach(() => {
    jest.clearAllMocks();
    oldDefault = { id: 30, companyId: COMPANY_A, update: jest.fn() };
    findOneMock.mockResolvedValue(oldDefault);
  });

  it.each([
    ["sem isDefault", { name: "Alterada" }],
    ["com isDefault", { name: "Alterada", isDefault: true }],
    [
      "com companyId no corpo",
      { name: "Alterada", isDefault: true, companyId: COMPANY_A }
    ],
    ["com filas", { name: "Alterada", queueIds: [1, 2] }]
  ])(
    "update de conexao de empresa diferente retorna 404 sem escrita (%s)",
    async (_label, body) => {
      const record = buildRecord(COMPANY_B);
      showMock.mockResolvedValue(record);

      await expect(
        update(asAdminOfA({ whatsappId: "20" }, body), response())
      ).rejects.toMatchObject({
        message: "ERR_NO_WAPP_FOUND",
        statusCode: 404
      });

      expect(record.update).not.toHaveBeenCalled();
      expect(oldDefault.update).not.toHaveBeenCalled();
      expect(AssociateWhatsappQueue).not.toHaveBeenCalled();
      expect(sendWhatsappUpdate).not.toHaveBeenCalled();
    }
  );

  it("update de conexao inexistente retorna o mesmo 404", async () => {
    showMock.mockResolvedValue(null);

    await expect(
      update(
        asAdminOfA({ whatsappId: "99" }, { name: "Nova", isDefault: true }),
        response()
      )
    ).rejects.toMatchObject({ message: "ERR_NO_WAPP_FOUND", statusCode: 404 });

    expect(oldDefault.update).not.toHaveBeenCalled();
  });

  it("update da propria empresa funciona e nao grava companyId", async () => {
    const record = buildRecord(COMPANY_A);
    showMock.mockResolvedValue(record);
    const res = response();

    await update(
      asAdminOfA(
        { whatsappId: "20" },
        {
          name: "Alterada",
          isDefault: true,
          companyId: COMPANY_B,
          queueIds: [3]
        }
      ),
      res
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(record.update).toHaveBeenCalledTimes(1);
    const payload = record.update.mock.calls[0][0];
    expect(payload).not.toHaveProperty("companyId");
    expect(payload).toMatchObject({ name: "Alterada", isDefault: true });
    expect(findOneMock).toHaveBeenCalledWith({
      where: expect.objectContaining({ isDefault: true, companyId: COMPANY_A })
    });
    expect(oldDefault.update).toHaveBeenCalledWith({ isDefault: false });
    expect(AssociateWhatsappQueue).toHaveBeenCalledWith(record, [3]);
    expect(sendWhatsappUpdate).toHaveBeenCalledWith(record);
  });

  it("show de conexao de empresa diferente continua 403", async () => {
    showMock.mockResolvedValue(buildRecord(COMPANY_B));

    await expect(
      show(asAdminOfA({ whatsappId: "20" }), response())
    ).rejects.toMatchObject({ message: "ERR_FORBIDDEN", statusCode: 403 });
  });

  it("remove de conexao de empresa diferente continua 403 sem exclusao", async () => {
    showMock.mockResolvedValue(buildRecord(COMPANY_B));

    await expect(
      remove(asAdminOfA({ whatsappId: "20" }), response())
    ).rejects.toMatchObject({ message: "ERR_FORBIDDEN", statusCode: 403 });

    expect(DeleteWhatsAppService).not.toHaveBeenCalled();
  });
});
