import { Op } from "sequelize";
import Contact from "../../../models/Contact";
import Whatsapp from "../../../models/Whatsapp";
import ShowBaileysService from "../../BaileysServices/ShowBaileysService";
import CreateContactService from "../../ContactServices/CreateContactService";
import { updateContact } from "../../ContactServices/CreateOrUpdateContactService";
import ImportContactsService from "../ImportContactsService";

jest.mock("../../../libs/wbot", () => ({
  __esModule: true,
  getWbot: jest.fn(() => ({ id: 1 }))
}));
jest.mock("../../../models/Contact", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../../../models/Whatsapp", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../../BaileysServices/ShowBaileysService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../ContactServices/CreateContactService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../ContactServices/CreateOrUpdateContactService", () => ({
  __esModule: true,
  updateContact: jest.fn()
}));
jest.mock("../../../utils/logger", () => ({
  __esModule: true,
  logger: { error: jest.fn(), debug: jest.fn() }
}));

const findOne = Contact.findOne as jest.Mock;

const runImport = async (contactId: string) => {
  (ShowBaileysService as jest.Mock).mockResolvedValue([
    { contactId, payload: { name: "Contato" } }
  ]);
  await ImportContactsService(4, 1);
};

describe("ImportContactsService phone normalization", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (Whatsapp.findOne as jest.Mock).mockResolvedValue({
      id: 1,
      apiMode: "baileys"
    });
    findOne.mockResolvedValue(null);
  });

  it("updates an existing contact stored in another exact format", async () => {
    const existing = { id: 7, number: "11999990000" };
    findOne.mockResolvedValue(existing);

    await runImport("551199990000@s.whatsapp.net");

    expect(findOne).toHaveBeenCalledWith({
      where: {
        companyId: 4,
        number: {
          [Op.in]: [
            "5511999990000",
            "11999990000",
            "551199990000",
            "1199990000"
          ]
        }
      }
    });
    expect(updateContact).toHaveBeenCalledWith(
      existing,
      { name: "Contato" },
      "external"
    );
    expect(CreateContactService).not.toHaveBeenCalled();
  });

  it("creates new contacts with the canonical number", async () => {
    await runImport("551199990000@s.whatsapp.net");

    expect(CreateContactService).toHaveBeenCalledWith(
      expect.objectContaining({
        number: "5511999990000",
        companyId: 4,
        isLid: false
      })
    );
  });

  it("never treats a foreign 11-digit JID as a Brazilian national number", async () => {
    await runImport("79999990000@s.whatsapp.net");

    expect(findOne.mock.calls[0][0].where.number[Op.in]).toEqual([
      "79999990000"
    ]);
    expect(CreateContactService).toHaveBeenCalledWith(
      expect.objectContaining({
        number: "79999990000",
        requireCountryCode: true
      })
    );
  });

  it("keeps LID contacts exactly as before", async () => {
    await runImport("551199990000@lid");

    expect(findOne.mock.calls[0][0].where.number[Op.in]).toEqual([
      "551199990000"
    ]);
    expect(CreateContactService).toHaveBeenCalledWith(
      expect.objectContaining({ number: "551199990000", isLid: true })
    );
  });
});
