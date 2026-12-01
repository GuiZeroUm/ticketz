import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import { isValidBirthday } from "../ScheduleServices/recurrence";
import ContactCustomField from "../../models/ContactCustomField";
import {
  canonicalBrazilNumber,
  contactNumberLookupValues
} from "../../helpers/BrazilPhone";
import {
  contactNameLockOnCreate,
  ContactNameSource
} from "./ContactNamePolicy";

interface ExtraInfo extends ContactCustomField {
  name: string;
  value: string;
}

interface Request {
  name: string;
  number: string;
  email?: string;
  profilePicUrl?: string;
  companyId: number;
  extraInfo?: ExtraInfo[];
  disableBot?: boolean;
  language?: string;
  nickname?: string;
  birthdayDay?: number | null;
  birthdayMonth?: number | null;
  nameSource?: ContactNameSource;
  isGroup?: boolean;
  isLid?: boolean;
  // Set when the number comes from a WhatsApp id (always with country code).
  requireCountryCode?: boolean;
}

const CreateContactService = async ({
  name,
  number,
  email = "",
  companyId,
  extraInfo = [],
  disableBot = false,
  language,
  nickname = "",
  birthdayDay,
  birthdayMonth,
  nameSource = "manual",
  isGroup = false,
  isLid = false,
  requireCountryCode = false
}: Request): Promise<Contact> => {
  const normalizedBirthdayDay = birthdayDay ? Number(birthdayDay) : null;
  const normalizedBirthdayMonth = birthdayMonth ? Number(birthdayMonth) : null;
  if (!isValidBirthday(normalizedBirthdayDay, normalizedBirthdayMonth)) {
    throw new AppError("ERR_INVALID_BIRTHDAY", 400);
  }
  // Brazilian numbers with a DDD are stored canonically (55 + DDD + 9th digit
  // for mobiles); anything else (no DDD, groups, LIDs, foreign) is kept as is.
  const phoneOptions = { isGroup, isLid, requireCountryCode };
  const storedNumber = canonicalBrazilNumber(number, phoneOptions) || number;

  // Exact equivalent formats only (same DDD, with/without 55 and 9th digit).
  const numberExists = await Contact.findOne({
    where: {
      companyId,
      number: {
        [Op.in]: contactNumberLookupValues(storedNumber, phoneOptions)
      }
    }
  });

  if (numberExists) {
    throw new AppError("ERR_DUPLICATED_CONTACT");
  }

  const nameLocked = await contactNameLockOnCreate(
    companyId,
    nameSource,
    false
  );

  const contact = await Contact.create(
    {
      name,
      number: storedNumber,
      email,
      extraInfo: extraInfo.map(info => ({
        name: info.name,
        value: info.value
      })),
      companyId,
      disableBot,
      language,
      nickname,
      birthdayDay: normalizedBirthdayDay,
      birthdayMonth: normalizedBirthdayMonth,
      nameLocked
    },
    {
      include: ["extraInfo"]
    }
  );

  await contact.reload({
    include: ["tags", "extraInfo"]
  });

  return contact;
};

export default CreateContactService;
