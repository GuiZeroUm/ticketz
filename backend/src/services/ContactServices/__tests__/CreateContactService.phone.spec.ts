import { Op } from "sequelize";
import Contact from "../../../models/Contact";
import CreateContactService from "../CreateContactService";

jest.mock("../../../models/Contact", () => ({
  __esModule: true,
  default: { findOne: jest.fn(), create: jest.fn() }
}));
jest.mock("../../ScheduleServices/recurrence", () => ({
  __esModule: true,
  isValidBirthday: jest.fn(() => true)
}));
jest.mock("../ContactNamePolicy", () => ({
  __esModule: true,
  contactNameLockOnCreate: jest.fn(async () => false)
}));

const findOne = Contact.findOne as jest.Mock;
const create = Contact.create as jest.Mock;

const lookupNumbers = (): string[] =>
  findOne.mock.calls[0][0].where.number[Op.in];

describe("CreateContactService phone normalization", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    findOne.mockResolvedValue(null);
    create.mockImplementation(async data => ({
      ...data,
      reload: jest.fn()
    }));
  });

  it("stores the canonical number and looks up all exact variants", async () => {
    await CreateContactService({
      name: "Contato",
      number: "1199990000",
      companyId: 4
    });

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
    expect(create.mock.calls[0][0].number).toBe("5511999990000");
  });

  it("refuses to create a duplicate stored in another format", async () => {
    findOne.mockResolvedValue({ id: 1, number: "551199990000" });

    await expect(
      CreateContactService({
        name: "Contato",
        number: "11999990000",
        companyId: 4
      })
    ).rejects.toMatchObject({ message: "ERR_DUPLICATED_CONTACT" });
    expect(create).not.toHaveBeenCalled();
  });

  it("never looks up by the last 8 digits or across DDDs", async () => {
    await CreateContactService({
      name: "Contato",
      number: "5521999990000",
      companyId: 4
    });

    const numbers = lookupNumbers();
    expect(numbers.every(value => value.includes("21"))).toBe(true);
    expect(numbers).not.toContain("99990000");
    expect(numbers.some(value => value.includes("5511"))).toBe(false);
  });

  it("keeps numbers without DDD exactly as provided", async () => {
    await CreateContactService({
      name: "Contato",
      number: "999990000",
      companyId: 4
    });

    expect(lookupNumbers()).toEqual(["999990000"]);
    expect(create.mock.calls[0][0].number).toBe("999990000");
  });

  it("keeps LID and group numbers untouched", async () => {
    await CreateContactService({
      name: "Contato",
      number: "5511999990000",
      companyId: 4,
      isLid: true
    });
    await CreateContactService({
      name: "Grupo",
      number: "551199990000",
      companyId: 4,
      isGroup: true
    });

    expect(create.mock.calls[0][0].number).toBe("5511999990000");
    expect(create.mock.calls[1][0].number).toBe("551199990000");
    expect(findOne.mock.calls[1][0].where.number[Op.in]).toEqual([
      "551199990000"
    ]);
  });
});
