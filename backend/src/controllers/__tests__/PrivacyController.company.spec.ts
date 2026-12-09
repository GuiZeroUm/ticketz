/* eslint-disable @typescript-eslint/no-explicit-any */
import { show, update } from "../PrivacyController";
import ShowWhatsAppService from "../../services/WhatsappService/ShowWhatsAppService";
import ShowPrivacyService from "../../services/PrivacyService/ShowPrivacyService";
import UpdatePrivacyWhatsapp from "../../services/PrivacyService/UpdatePrivacyWhatsapp";

jest.mock("../../services/WhatsappService/ShowWhatsAppService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/PrivacyService/ShowPrivacyService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../services/PrivacyService/UpdatePrivacyWhatsapp", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../libs/wbot", () => ({ getWbot: jest.fn() }));

const COMPANY_A = 1;
const COMPANY_B = 2;

const showMock = ShowWhatsAppService as jest.Mock;

const buildRecord = (companyId: number, status = "CONNECTED") => ({
  id: 20,
  companyId,
  status,
  channel: "whatsapp",
  apiMode: "baileys"
});

const response = () => {
  const res: any = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
};

const asAdminOfA = (whatsappId: string, body: any = {}) =>
  ({
    params: { whatsappId },
    body,
    user: { id: "5", companyId: COMPANY_A, profile: "admin", isSuper: false }
  }) as any;

const captureError = async (fn: () => Promise<unknown>) => {
  try {
    await fn();
  } catch (err) {
    return { message: err.message, statusCode: err.statusCode };
  }
  return null;
};

describe("PrivacyController restringe privacidade a empresa do usuario", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (ShowPrivacyService as jest.Mock).mockResolvedValue({
      readreceipts: "all"
    });
    (UpdatePrivacyWhatsapp as jest.Mock).mockResolvedValue(true);
  });

  it.each(["CONNECTED", "DISCONNECTED"])(
    "show de conexao de empresa diferente (%s) retorna 404",
    async status => {
      showMock.mockResolvedValue(buildRecord(COMPANY_B, status));

      await expect(show(asAdminOfA("20"), response())).rejects.toMatchObject({
        message: "ERR_NOT_FOUND",
        statusCode: 404
      });

      expect(ShowPrivacyService).not.toHaveBeenCalled();
    }
  );

  it.each(["CONNECTED", "DISCONNECTED"])(
    "update de conexao de empresa diferente (%s) retorna 404",
    async status => {
      showMock.mockResolvedValue(buildRecord(COMPANY_B, status));

      await expect(
        update(asAdminOfA("20", { readreceipts: "none" }), response())
      ).rejects.toMatchObject({ message: "ERR_NOT_FOUND", statusCode: 404 });

      expect(UpdatePrivacyWhatsapp).not.toHaveBeenCalled();
      expect(ShowPrivacyService).not.toHaveBeenCalled();
    }
  );

  it("erro igual para conexao inexistente e de empresa diferente", async () => {
    showMock.mockResolvedValue(null);
    const missingShow = await captureError(() =>
      show(asAdminOfA("99"), response())
    );
    const missingUpdate = await captureError(() =>
      update(asAdminOfA("99"), response())
    );

    showMock.mockResolvedValue(buildRecord(COMPANY_B, "DISCONNECTED"));
    const foreignShow = await captureError(() =>
      show(asAdminOfA("20"), response())
    );
    const foreignUpdate = await captureError(() =>
      update(asAdminOfA("20"), response())
    );

    expect(missingShow).toEqual({ message: "ERR_NOT_FOUND", statusCode: 404 });
    expect(foreignShow).toEqual(missingShow);
    expect(missingUpdate).toEqual(missingShow);
    expect(foreignUpdate).toEqual(missingShow);
  });

  it("show da propria empresa conectada funciona", async () => {
    showMock.mockResolvedValue(buildRecord(COMPANY_A));
    const res = response();

    await show(asAdminOfA("20"), res);

    expect(ShowPrivacyService).toHaveBeenCalledWith("20");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ readreceipts: "all" });
  });

  it("update da propria empresa conectada funciona", async () => {
    showMock.mockResolvedValue(buildRecord(COMPANY_A));
    const res = response();
    const body = { readreceipts: "none" };

    await update(asAdminOfA("20", body), res);

    expect(UpdatePrivacyWhatsapp).toHaveBeenCalledWith(20, body, true);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("propria empresa desconectada mantem ERR_NOT_CONNECTED", async () => {
    showMock.mockResolvedValue(buildRecord(COMPANY_A, "DISCONNECTED"));

    await expect(show(asAdminOfA("20"), response())).rejects.toMatchObject({
      message: "ERR_NOT_CONNECTED",
      statusCode: 404
    });
    expect(ShowPrivacyService).not.toHaveBeenCalled();
  });
});
