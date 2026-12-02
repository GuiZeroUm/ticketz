import { Op } from "sequelize";
import Contact from "../../../models/Contact";
import CreateOrUpdateContactService, {
  updateContact
} from "../../ContactServices/CreateOrUpdateContactService";
import { CheckNumberAndCreateContact } from "../CheckNumber";

jest.mock("../../../helpers/GetDefaultWhatsApp", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../../libs/wbot", () => ({
  __esModule: true,
  getWbot: jest.fn()
}));
jest.mock("../../../models/Contact", () => ({
  __esModule: true,
  default: { findOne: jest.fn() }
}));
jest.mock("../verifyContact", () => ({
  __esModule: true,
  verifyContact: jest.fn()
}));
jest.mock("../../ContactServices/CreateOrUpdateContactService", () => ({
  __esModule: true,
  default: jest.fn(),
  updateContact: jest.fn()
}));

const findOne = Contact.findOne as jest.Mock;
const official = { id: 1, apiMode: "official" } as never;

describe("CheckNumberAndCreateContact (official API)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    findOne.mockResolvedValue(null);
  });

  it("reuses a contact stored in an equivalent format", async () => {
    const existing = { id: 3, number: "551199990000" };
    findOne.mockResolvedValue(existing);
    (updateContact as jest.Mock).mockResolvedValue(existing);

    await expect(
      CheckNumberAndCreateContact("11999990000", "Contato", 4, official)
    ).resolves.toBe(existing);

    expect(findOne.mock.calls[0][0].where).toEqual({
      companyId: 4,
      number: {
        [Op.in]: ["5511999990000", "11999990000", "551199990000", "1199990000"]
      }
    });
    expect(updateContact).toHaveBeenCalledWith(
      existing,
      { name: "Contato" },
      "manual"
    );
    expect(CreateOrUpdateContactService).not.toHaveBeenCalled();
  });

  it("creates with the canonical number when nothing matches", async () => {
    await CheckNumberAndCreateContact("(11) 9999-0000", "Contato", 4, official);

    expect(CreateOrUpdateContactService).toHaveBeenCalledWith(
      expect.objectContaining({ number: "5511999990000", companyId: 4 })
    );
  });

  it("keeps numbers without DDD as plain digits", async () => {
    await CheckNumberAndCreateContact("99999-0000", "Contato", 4, official);

    expect(findOne.mock.calls[0][0].where.number[Op.in]).toEqual(["999990000"]);
    expect(CreateOrUpdateContactService).toHaveBeenCalledWith(
      expect.objectContaining({ number: "999990000" })
    );
  });
});
