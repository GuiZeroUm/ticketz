import Contact from "../../../models/Contact";
import CreateOrUpdateContactService, {
  updateContact
} from "../../ContactServices/CreateOrUpdateContactService";
import MergeContactsService from "../../ContactServices/MergeContactsService";
import FindOrCreateMetaContactService, {
  metaContactLocks
} from "../FindOrCreateMetaContactService";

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

const findAll = Contact.findAll as jest.Mock;
const createOrUpdate = CreateOrUpdateContactService as jest.Mock;
const update = updateContact as jest.Mock;
const merge = MergeContactsService as jest.Mock;

const deferred = <T>() => {
  let resolve: (value: T) => void;
  const promise = new Promise<T>(done => {
    resolve = done;
  });
  return { promise, resolve };
};

const flush = () => new Promise(resolve => setImmediate(resolve));

const contact = (id: number, number: string): Contact =>
  ({ id, number }) as Contact;

describe("FindOrCreateMetaContactService locking", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    merge.mockImplementation(
      async (contacts: Contact[]) => contacts[0] || null
    );
    update.mockImplementation(async (found: Contact) => found);
  });

  it("does not make different contacts wait on each other", async () => {
    const slowLookup = deferred<Contact[]>();
    findAll.mockImplementation(({ where }) =>
      where.number[Object.getOwnPropertySymbols(where.number)[0]].includes(
        "5511900000001"
      )
        ? slowLookup.promise
        : Promise.resolve([contact(2, "5511900000002")])
    );

    const first = FindOrCreateMetaContactService({
      companyId: 1,
      name: "A",
      number: "5511900000001"
    });
    const second = FindOrCreateMetaContactService({
      companyId: 1,
      name: "B",
      number: "5511900000002"
    });

    // The second contact finishes while the first one is still blocked.
    await expect(second).resolves.toMatchObject({ id: 2 });

    slowLookup.resolve([contact(1, "5511900000001")]);
    await expect(first).resolves.toMatchObject({ id: 1 });
    expect(metaContactLocks.size).toBe(0);
  });

  it("serializes deliveries for the same contact", async () => {
    const slowLookup = deferred<Contact[]>();
    findAll
      .mockImplementationOnce(() => slowLookup.promise)
      .mockResolvedValueOnce([contact(7, "5511987650007")]);

    const first = FindOrCreateMetaContactService({
      companyId: 1,
      name: "A",
      number: "5511987650007"
    });
    // Same contact delivered without the ninth digit maps to the same key.
    const second = FindOrCreateMetaContactService({
      companyId: 1,
      name: "A",
      number: "551187650007"
    });

    await flush();
    expect(findAll).toHaveBeenCalledTimes(1);

    slowLookup.resolve([]);
    createOrUpdate.mockResolvedValueOnce(contact(7, "5511987650007"));
    await first;
    await second;

    expect(findAll).toHaveBeenCalledTimes(2);
    expect(createOrUpdate).toHaveBeenCalledTimes(1);
    expect(metaContactLocks.size).toBe(0);
  });

  it("re-reads the existing contact when create hits the unique index", async () => {
    const existing = contact(9, "5511900000009");
    findAll.mockResolvedValueOnce([]).mockResolvedValueOnce([existing]);
    createOrUpdate.mockRejectedValueOnce(
      Object.assign(new Error("duplicate"), {
        name: "SequelizeUniqueConstraintError"
      })
    );

    await expect(
      FindOrCreateMetaContactService({
        companyId: 1,
        name: "C",
        number: "5511900000009"
      })
    ).resolves.toBe(existing);

    expect(findAll).toHaveBeenCalledTimes(2);
    expect(update).toHaveBeenCalledWith(
      existing,
      { name: "C", number: "5511900000009", isGroup: false },
      "external"
    );
  });

  it("does not retry on other errors", async () => {
    findAll.mockResolvedValueOnce([]);
    createOrUpdate.mockRejectedValueOnce(new Error("db down"));

    await expect(
      FindOrCreateMetaContactService({
        companyId: 1,
        name: "C",
        number: "5511900000010"
      })
    ).rejects.toThrow("db down");
    expect(findAll).toHaveBeenCalledTimes(1);
  });
});
