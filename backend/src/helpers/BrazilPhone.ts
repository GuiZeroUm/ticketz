// Safe normalization of Brazilian phone numbers.
//
// The canonical format is `55` + DDD (2 digits) + local number, where mobile
// local numbers always carry the 9th digit (`9` + 8 digits) and landlines keep
// their 8 digits. Normalization only happens when the input unambiguously
// carries a valid DDD: the DDD is never inferred, numbers are never matched by
// their last 8 digits and variants never cross DDDs.

export interface CanonicalBrazilNumberOptions {
  isGroup?: boolean;
  isLid?: boolean;
  // Only accept `55` + DDD + local. Use for WhatsApp ids (JID / Meta wa_id),
  // which always carry the country code: a 10/11-digit id there is a foreign
  // number (e.g. country code 7 + 10 digits), never a national Brazilian one.
  requireCountryCode?: boolean;
}

// Area codes (DDD) currently assigned by Anatel.
export const BRAZIL_DDDS: ReadonlySet<string> = new Set([
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "21",
  "22",
  "24",
  "27",
  "28",
  "31",
  "32",
  "33",
  "34",
  "35",
  "37",
  "38",
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
  "47",
  "48",
  "49",
  "51",
  "53",
  "54",
  "55",
  "61",
  "62",
  "63",
  "64",
  "65",
  "66",
  "67",
  "68",
  "69",
  "71",
  "73",
  "74",
  "75",
  "77",
  "79",
  "81",
  "82",
  "83",
  "84",
  "85",
  "86",
  "87",
  "88",
  "89",
  "91",
  "92",
  "93",
  "94",
  "95",
  "96",
  "97",
  "98",
  "99"
]);

const splitDddAndLocal = (
  digits: string,
  requireCountryCode: boolean
): { ddd: string; local: string } | null => {
  if (!requireCountryCode && (digits.length === 10 || digits.length === 11)) {
    return { ddd: digits.slice(0, 2), local: digits.slice(2) };
  }

  if (
    (digits.length === 12 || digits.length === 13) &&
    digits.startsWith("55")
  ) {
    return { ddd: digits.slice(2, 4), local: digits.slice(4) };
  }

  return null;
};

/**
 * Returns the canonical Brazilian number (`55` + DDD + local) or `null` when
 * the input must be kept as is: no DDD (8/9 digits), groups, LIDs, foreign
 * numbers, invalid DDDs or any other non canonical length (e.g. a duplicated
 * `55` prefix).
 */
export const canonicalBrazilNumber = (
  raw: string | null | undefined,
  {
    isGroup = false,
    isLid = false,
    requireCountryCode = false
  }: CanonicalBrazilNumberOptions = {}
): string | null => {
  if (!raw || isGroup || isLid) {
    return null;
  }

  const value = `${raw}`.trim();

  // JIDs, LIDs and group ids are never phone numbers to normalize here.
  if (value.includes("@")) {
    return null;
  }

  const digits = value.replace(/\D/g, "");

  // An explicit international prefix other than +55 is a foreign number; with
  // +55 the rest must be DDD + local (never read "+55" itself as the DDD).
  const hasInternationalPrefix = /^(\+|00)/.test(value);
  if (hasInternationalPrefix && !/^(\+|00)\s*55/.test(value)) {
    return null;
  }

  const parts = splitDddAndLocal(
    value.startsWith("00") ? digits.slice(2) : digits,
    requireCountryCode || hasInternationalPrefix
  );

  if (!parts || !BRAZIL_DDDS.has(parts.ddd)) {
    return null;
  }

  const { ddd, local } = parts;

  if (local.length === 9) {
    return local[0] === "9" ? `55${ddd}${local}` : null;
  }

  // local.length === 8
  if (/[2-5]/.test(local[0])) {
    return `55${ddd}${local}`;
  }

  if (/[6-9]/.test(local[0])) {
    return `55${ddd}9${local}`;
  }

  return null;
};

/**
 * Exact stored formats equivalent to a Brazilian number: with/without `55`
 * and, for mobiles, with/without the 9th digit. Always the same DDD. Returns
 * an empty list when the input is not a canonicalizable Brazilian number.
 */
export const brazilNumberVariants = (
  raw: string | null | undefined,
  options: CanonicalBrazilNumberOptions = {}
): string[] => {
  const canonical = canonicalBrazilNumber(raw, options);

  if (!canonical) {
    return [];
  }

  const national = canonical.slice(2);
  const variants = [canonical, national];

  // Only a mobile whose digit after the 9 is 6-9 has a legacy 8-digit form
  // (same rule as NormalizePhone). `55DD9[0-5]...` without the 9 would be
  // `55DD[0-5]...`, a landline that belongs to someone else.
  if (canonical.length === 13 && /[6-9]/.test(canonical[5])) {
    const withoutNinth = `${canonical.slice(0, 4)}${canonical.slice(5)}`;
    variants.push(withoutNinth, withoutNinth.slice(2));
  }

  return variants;
};

/**
 * Numbers to use in an exact `Op.in` lookup for a contact: the Brazilian
 * variants when the number is canonicalizable, otherwise just the value as
 * provided.
 */
export const contactNumberLookupValues = (
  raw: string,
  options: CanonicalBrazilNumberOptions = {}
): string[] => {
  const variants = brazilNumberVariants(raw, options);

  return variants.length ? variants : [raw];
};
