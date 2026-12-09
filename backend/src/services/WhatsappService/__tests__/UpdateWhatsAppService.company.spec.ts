/* eslint-disable @typescript-eslint/no-explicit-any */
import Whatsapp from "../../../models/Whatsapp";
import UpdateWhatsAppService from "../UpdateWhatsAppService";
import AssociateWhatsappQueue from "../AssociateWhatsappQueue";
import ShowWhatsAppService from "../ShowWhatsAppService";

jest.mock("../../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../AssociateWhatsappQueue", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../ShowWhatsAppService", () => ({
  __esModule: true,
  default: jest.fn()
}));

const COMPANY_A = 1;
const COMPANY_B = 2;

const findOneMock = Whatsapp.findOne as jest.Mock;
const showMock = ShowWhatsAppService as jest.Mock;

const buildRecord = (companyId: number) => {
  const record: any = { id: 20, companyId };
  record.update = jest.fn().mockResolvedValue(record);
  return record;
};

describe("UpdateWhatsAppService restringe a empresa do usuario", () => {
  let oldDefault: any;

  beforeEach(() => {
    jest.clearAllMocks();
    oldDefault = { id: 30, companyId: COMPANY_A, update: jest.fn() };
    findOneMock.mockResolvedValue(oldDefault);
  });

  it("registro de empresa diferente: 404 antes de qualquer escrita", async () => {
    const record = buildRecord(COMPANY_B);
    showMock.mockResolvedValue(record);

    await expect(
      UpdateWhatsAppService({
        whatsappId: "20",
        companyId: COMPANY_A,
        whatsappData: { name: "Alterada", isDefault: true, queueIds: [1] }
      })
    ).rejects.toMatchObject({ message: "ERR_NO_WAPP_FOUND", statusCode: 404 });

    expect(findOneMock).not.toHaveBeenCalled();
    expect(oldDefault.update).not.toHaveBeenCalled();
    expect(record.update).not.toHaveBeenCalled();
    expect(AssociateWhatsappQueue).not.toHaveBeenCalled();
  });

  it("registro inexistente: 404 sem desmarcar a conexao padrao", async () => {
    showMock.mockResolvedValue(null);

    await expect(
      UpdateWhatsAppService({
        whatsappId: "99",
        companyId: COMPANY_A,
        whatsappData: { isDefault: true }
      })
    ).rejects.toMatchObject({ message: "ERR_NO_WAPP_FOUND", statusCode: 404 });

    expect(oldDefault.update).not.toHaveBeenCalled();
  });

  it("registro da propria empresa: atualiza sem gravar companyId", async () => {
    const record = buildRecord(COMPANY_A);
    showMock.mockResolvedValue(record);

    const result = await UpdateWhatsAppService({
      whatsappId: "20",
      companyId: COMPANY_A,
      whatsappData: {
        name: "Alterada",
        isDefault: true,
        companyId: COMPANY_B,
        queueIds: [4]
      }
    });

    expect(result).toEqual({
      whatsapp: record,
      oldDefaultWhatsapp: oldDefault
    });
    expect(oldDefault.update).toHaveBeenCalledWith({ isDefault: false });
    expect(record.update.mock.calls[0][0]).not.toHaveProperty("companyId");
    expect(AssociateWhatsappQueue).toHaveBeenCalledWith(record, [4]);
  });
});
