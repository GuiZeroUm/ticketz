import { Op } from "sequelize";
import Contact from "../../../models/Contact";
import CreateOrUpdateContactService, {
  updateContact
} from "../../ContactServices/CreateOrUpdateContactService";
import MergeContactsService from "../../ContactServices/MergeContactsService";
import FindOrCreateMetaContactService from "../FindOrCreateMetaContactService";

jest.mock("../../../models/Contact", () => ({
  __esModule: true,
  default: { findAll: jest.fn() }
}));

jest.mock("../../ContactServices/CreateOrUpdateContactService", () => ({
  __esModule: true,
  default: jest.fn(),
  updateContact: jest.fn()
}));

jest.mock("../../ContactServices/MergeContactsService", () => ({
  __esModule: true,
  default: jest.fn()
}));

const findAll = Contact.findAll as jest.MockedFunction<typeof Contact.findAll>;
const createOrUpdate = CreateOrUpdateContactService as jest.MockedFunction<
  typeof CreateOrUpdateContactService
>;
const update = updateContact as jest.MockedFunction<typeof updateContact>;
const merge = MergeContactsService as jest.MockedFunction<
  typeof MergeContactsService
>;

const contact = (id: number, number: string): Contact =>
  ({ id, number }) as Contact;

describe("FindOrCreateMetaContactService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("merges Brazilian contacts stored with and without the ninth digit", async () => {
    const legacy = contact(1, "556899990000");
    const canonical = contact(2, "5568999990000");

    findAll.mockResolvedValue([legacy, canonical]);
    merge.mockResolvedValue(canonical);
    update.mockResolvedValue(canonical);

    await expect(
      FindOrCreateMetaContactService({
        companyId: 9,
        name: "Contato",
        number: "556899990000"
      })
    ).resolves.toBe(canonical);

    const query = findAll.mock.calls[0][0];
    expect(query.where).toEqual({
      companyId: 9,
      number: {
        [Op.in]: ["556899990000", "5568999990000", "68999990000", "6899990000"]
      }
    });
    expect(merge).toHaveBeenCalledWith([legacy, canonical], {
      companyId: 9,
      preferredWinner: canonical
    });
    expect(update).toHaveBeenCalledWith(
      canonical,
      {
        name: "Contato",
        number: "5568999990000",
        isGroup: false
      },
      "external"
    );
    expect(createOrUpdate).not.toHaveBeenCalled();
  });

  it("finds a contact stored in national format instead of creating a duplicate", async () => {
    const national = contact(3, "11999990000");

    findAll.mockResolvedValue([national]);
    merge.mockResolvedValue(national);
    update.mockResolvedValue(national);

    await expect(
      FindOrCreateMetaContactService({
        companyId: 9,
        name: "Contato",
        number: "551199990000"
      })
    ).resolves.toBe(national);

    const numbers = findAll.mock.calls[0][0].where as {
      number: Record<symbol, string[]>;
    };
    expect(numbers.number[Op.in]).toEqual(
      expect.arrayContaining(["11999990000", "1199990000"])
    );
    expect(numbers.number[Op.in]).not.toContain("99990000");
    expect(update).toHaveBeenCalledWith(
      national,
      expect.objectContaining({ number: "5511999990000" }),
      "external"
    );
    expect(createOrUpdate).not.toHaveBeenCalled();
  });

  it("never looks up other DDDs or by the last 8 digits", async () => {
    findAll.mockResolvedValue([]);
    merge.mockResolvedValue(null);
    createOrUpdate.mockResolvedValue(contact(4, "5521999990000"));

    await FindOrCreateMetaContactService({
      companyId: 9,
      name: "Contato",
      number: "5521999990000"
    });

    const { number } = findAll.mock.calls[0][0].where as {
      number: Record<symbol, string[]>;
    };
    expect(number[Op.in].every(value => value.includes("21"))).toBe(true);
    expect(number[Op.in]).not.toContain("99990000");
    expect(number[Op.in]).not.toContain("999990000");
  });

  it("never looks up or merges the landline of a 9[0-5] mobile", async () => {
    const mobile = contact(7, "5511955550000");

    findAll.mockResolvedValue([mobile]);
    merge.mockResolvedValue(mobile);
    update.mockResolvedValue(mobile);

    await expect(
      FindOrCreateMetaContactService({
        companyId: 9,
        name: "Contato",
        number: "5511955550000"
      })
    ).resolves.toBe(mobile);

    const { number } = findAll.mock.calls[0][0].where as {
      number: Record<symbol, string[]>;
    };
    expect(number[Op.in]).toEqual(["5511955550000", "11955550000"]);
    expect(number[Op.in]).not.toContain("551155550000");
    expect(number[Op.in]).not.toContain("1155550000");
    expect(merge).toHaveBeenCalledWith([mobile], {
      companyId: 9,
      preferredWinner: mobile
    });
    expect(createOrUpdate).not.toHaveBeenCalled();
  });

  it("keeps foreign wa_ids untouched (no national Brazilian reading)", async () => {
    findAll.mockResolvedValue([]);
    merge.mockResolvedValue(null);
    createOrUpdate.mockResolvedValue(contact(6, "79999990000"));

    await FindOrCreateMetaContactService({
      companyId: 9,
      name: "Contato",
      number: "79999990000"
    });

    const { number } = findAll.mock.calls[0][0].where as {
      number: Record<symbol, string[]>;
    };
    expect(number[Op.in]).toEqual(["79999990000"]);
    expect(createOrUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ number: "79999990000" })
    );
  });

  it("creates a new contact using the canonical Brazilian number", async () => {
    const created = contact(5, "5568999990000");

    findAll.mockResolvedValue([]);
    merge.mockResolvedValue(null);
    createOrUpdate.mockResolvedValue(created);

    await expect(
      FindOrCreateMetaContactService({
        companyId: 9,
        name: "Contato",
        number: "556899990000"
      })
    ).resolves.toBe(created);

    expect(createOrUpdate).toHaveBeenCalledWith({
      name: "Contato",
      number: "5568999990000",
      companyId: 9,
      channel: "whatsapp",
      isGroup: false,
      nameSource: "external"
    });
  });
});
