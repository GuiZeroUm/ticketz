import { Op } from "sequelize";
import { brazilNumberVariants } from "../../helpers/BrazilPhone";
import KeyedMutex from "../../helpers/KeyedMutex";
import normalizePhone, {
  NormalizedWhatsAppPhone
} from "../../helpers/NormalizePhone";
import Contact from "../../models/Contact";
import CreateOrUpdateContactService, {
  updateContact
} from "../ContactServices/CreateOrUpdateContactService";
import MergeContactsService from "../ContactServices/MergeContactsService";

interface Request {
  companyId: number;
  name: string;
  number: string;
}

// Keyed by company + canonical phone: deliveries for the same contact are
// serialized (so merge/create never race each other in this process), while
// different contacts proceed in parallel. Other writers (other processes, the
// Baileys path) are covered by the unique index on Contacts(number, companyId)
// and the retry below.
export const metaContactLocks = new KeyedMutex();
const contactIncludes = ["tags", "extraInfo", "whatsappLidMap"];

const unique = (values: string[]): string[] => [...new Set(values)];

const isUniqueConstraintError = (error: unknown): boolean =>
  (error as { name?: string })?.name === "SequelizeUniqueConstraintError";

const findOrCreate = async (
  companyId: number,
  name: string,
  number: string,
  normalized: NormalizedWhatsAppPhone
): Promise<Contact> => {
  // wa_id may come without the 9th digit; also match contacts stored in
  // national format. Exact same-DDD variants only, never by last 8 digits.
  // wa_id always carries the country code, so foreign ids are untouched.
  const candidates = unique([
    number,
    normalized.phone,
    normalized.wphone,
    ...brazilNumberVariants(number, { requireCountryCode: true })
  ]);
  const contacts = await Contact.findAll({
    where: {
      companyId,
      number: { [Op.in]: candidates }
    },
    include: contactIncludes
  });

  const preferredContact =
    contacts.find(contact => contact.number === normalized.phone) ||
    contacts.find(contact => contact.number === number) ||
    contacts.find(contact => contact.number === normalized.wphone) ||
    null;

  const contact = await MergeContactsService(contacts, {
    companyId,
    preferredWinner: preferredContact
  });

  if (contact) {
    return updateContact(
      contact,
      {
        name,
        number: normalized.phone,
        isGroup: false
      },
      "external"
    );
  }

  return CreateOrUpdateContactService({
    name,
    number: normalized.phone,
    companyId,
    channel: "whatsapp",
    isGroup: false,
    nameSource: "external"
  });
};

const FindOrCreateMetaContactService = async ({
  companyId,
  name,
  number
}: Request): Promise<Contact> => {
  const normalized = normalizePhone(number);

  return metaContactLocks.runExclusive(
    `${companyId}:${normalized.phone}`,
    async () => {
      try {
        return await findOrCreate(companyId, name, number, normalized);
      } catch (error) {
        if (!isUniqueConstraintError(error)) throw error;
        // Another writer committed the same number between our read and our
        // write. Run the lookup once more so the committed row is reused.
        return findOrCreate(companyId, name, number, normalized);
      }
    }
  );
};

export default FindOrCreateMetaContactService;
