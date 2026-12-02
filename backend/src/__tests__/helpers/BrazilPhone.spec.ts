import {
  brazilNumberVariants,
  canonicalBrazilNumber,
  contactNumberLookupValues
} from "../../helpers/BrazilPhone";

describe("canonicalBrazilNumber", () => {
  it("adds the 55 country code when the DDD is present", () => {
    expect(canonicalBrazilNumber("11999990000")).toBe("5511999990000");
    expect(canonicalBrazilNumber("1133330000")).toBe("551133330000");
  });

  it("keeps numbers already carrying 55 + DDD", () => {
    expect(canonicalBrazilNumber("5511999990000")).toBe("5511999990000");
    expect(canonicalBrazilNumber("551133330000")).toBe("551133330000");
  });

  it("adds the 9th digit to 8-digit mobiles (first local digit 6-9)", () => {
    expect(canonicalBrazilNumber("551199990000")).toBe("5511999990000");
    expect(canonicalBrazilNumber("1199990000")).toBe("5511999990000");
    expect(canonicalBrazilNumber("1166660000")).toBe("5511966660000");
  });

  it("never adds the 9th digit to landlines (first local digit 2-5)", () => {
    expect(canonicalBrazilNumber("551122220000")).toBe("551122220000");
    expect(canonicalBrazilNumber("1155550000")).toBe("551155550000");
  });

  it("strips formatting characters", () => {
    expect(canonicalBrazilNumber("+55 (11) 99999-0000")).toBe("5511999990000");
    expect(canonicalBrazilNumber("(11) 9999-0000")).toBe("5511999990000");
    expect(canonicalBrazilNumber("0055 11 99999 0000")).toBe("5511999990000");
  });

  it("returns null for numbers without DDD (never infers the DDD)", () => {
    expect(canonicalBrazilNumber("999990000")).toBeNull();
    expect(canonicalBrazilNumber("99990000")).toBeNull();
    expect(canonicalBrazilNumber("33330000")).toBeNull();
  });

  it("returns null for invalid DDDs", () => {
    expect(canonicalBrazilNumber("10999990000")).toBeNull();
    expect(canonicalBrazilNumber("5520999990000")).toBeNull();
    expect(canonicalBrazilNumber("5501999990000")).toBeNull();
  });

  it("returns null for invalid local numbers", () => {
    expect(canonicalBrazilNumber("11899990000")).toBeNull();
    expect(canonicalBrazilNumber("1111110000")).toBeNull();
    expect(canonicalBrazilNumber("551100000000")).toBeNull();
  });

  it("returns null for groups", () => {
    expect(canonicalBrazilNumber("120363000000000000@g.us")).toBeNull();
    expect(canonicalBrazilNumber("120363000000000000")).toBeNull();
    expect(
      canonicalBrazilNumber("5511999990000", { isGroup: true })
    ).toBeNull();
  });

  it("returns null for LIDs", () => {
    expect(canonicalBrazilNumber("100000000000000@lid")).toBeNull();
    expect(canonicalBrazilNumber("5511999990000", { isLid: true })).toBeNull();
    expect(canonicalBrazilNumber("5511999990000@s.whatsapp.net")).toBeNull();
  });

  it("returns null for international numbers", () => {
    expect(canonicalBrazilNumber("+1 415 555 0000")).toBeNull();
    expect(canonicalBrazilNumber("447700900000")).toBeNull();
    expect(canonicalBrazilNumber("00447700900000")).toBeNull();
  });

  it("never reads the +55 country code as the DDD", () => {
    expect(canonicalBrazilNumber("+55 9999-0000")).toBeNull();
    expect(canonicalBrazilNumber("+55 99999-0000")).toBeNull();
    expect(canonicalBrazilNumber("0055 9999 0000")).toBeNull();
  });

  it("only accepts 55 + DDD when the country code is required", () => {
    const options = { requireCountryCode: true };

    // WhatsApp ids always carry the country code: 11 digits there are foreign
    // (e.g. country code 7 + 10 digits), not a Brazilian national number.
    expect(canonicalBrazilNumber("79999990000", options)).toBeNull();
    expect(canonicalBrazilNumber("1199990000", options)).toBeNull();
    expect(canonicalBrazilNumber("551199990000", options)).toBe(
      "5511999990000"
    );
    expect(canonicalBrazilNumber("5511999990000", options)).toBe(
      "5511999990000"
    );
    expect(brazilNumberVariants("79999990000", options)).toEqual([]);
  });

  it("does not fix duplicated 55 or other non canonical lengths", () => {
    expect(canonicalBrazilNumber("555511999990000")).toBeNull();
    expect(canonicalBrazilNumber("55511999990000")).toBeNull();
    expect(canonicalBrazilNumber("55551199990000")).toBeNull();
  });

  it("returns null for empty input", () => {
    expect(canonicalBrazilNumber("")).toBeNull();
    expect(canonicalBrazilNumber(null)).toBeNull();
    expect(canonicalBrazilNumber(undefined)).toBeNull();
  });

  it("keeps different DDDs with the same last 8 digits distinct", () => {
    expect(canonicalBrazilNumber("11999990000")).toBe("5511999990000");
    expect(canonicalBrazilNumber("21999990000")).toBe("5521999990000");
  });
});

describe("brazilNumberVariants", () => {
  it("returns all exact formats of a mobile number", () => {
    const expected = [
      "5511999990000",
      "11999990000",
      "551199990000",
      "1199990000"
    ];

    expect(brazilNumberVariants("5511999990000")).toEqual(expected);
    expect(brazilNumberVariants("551199990000")).toEqual(expected);
    expect(brazilNumberVariants("11999990000")).toEqual(expected);
    expect(brazilNumberVariants("1199990000")).toEqual(expected);
  });

  it("returns only with/without 55 for landlines", () => {
    expect(brazilNumberVariants("551133330000")).toEqual([
      "551133330000",
      "1133330000"
    ]);
  });

  describe("9 followed by 0-5 (never a landline variant)", () => {
    const ddds = ["11", "21", "31", "68", "95"];
    const secondDigits = ["0", "1", "2", "3", "4", "5"];

    ddds.forEach(ddd => {
      secondDigits.forEach(second => {
        const local = `9${second}5550000`;
        const landline = `${second}5550000`;

        it(`keeps ${ddd}${local} distinct from landline ${ddd}${landline}`, () => {
          const expected = [`55${ddd}${local}`, `${ddd}${local}`];

          expect(canonicalBrazilNumber(`55${ddd}${local}`)).toBe(
            `55${ddd}${local}`
          );
          expect(brazilNumberVariants(`55${ddd}${local}`)).toEqual(expected);
          expect(brazilNumberVariants(`${ddd}${local}`)).toEqual(expected);
          expect(
            brazilNumberVariants(`55${ddd}${local}`, {
              requireCountryCode: true
            })
          ).toEqual(expected);

          const variants = brazilNumberVariants(`55${ddd}${local}`);
          expect(variants).not.toContain(`55${ddd}${landline}`);
          expect(variants).not.toContain(`${ddd}${landline}`);
          expect(contactNumberLookupValues(`55${ddd}${local}`)).not.toContain(
            `55${ddd}${landline}`
          );
        });
      });
    });

    it("excludes the landline for 5511955550000 / 11955550000", () => {
      ["5511955550000", "11955550000"].forEach(input => {
        const variants = brazilNumberVariants(input);
        expect(variants).toEqual(["5511955550000", "11955550000"]);
        expect(variants).not.toContain("551155550000");
        expect(variants).not.toContain("1155550000");
      });
    });

    it("leaves the landline 551155550000 variants unchanged", () => {
      expect(brazilNumberVariants("551155550000")).toEqual([
        "551155550000",
        "1155550000"
      ]);
      expect(brazilNumberVariants("551155550000")).not.toContain(
        "5511955550000"
      );
    });

    it("still links mobiles 9[6-9] with and without the 9th digit", () => {
      ["6", "7", "8", "9"].forEach(second => {
        const expected = [
          `55119${second}6660000`,
          `119${second}6660000`,
          `5511${second}6660000`,
          `11${second}6660000`
        ];

        expect(brazilNumberVariants(`55119${second}6660000`)).toEqual(expected);
        expect(brazilNumberVariants(`5511${second}6660000`)).toEqual(expected);
      });

      expect(brazilNumberVariants("5511966660000")).toContain("551166660000");
      expect(brazilNumberVariants("551166660000")).toContain("5511966660000");
    });
  });

  it("produces disjoint variants for different DDDs", () => {
    const ddd11 = brazilNumberVariants("11999990000");
    const ddd21 = brazilNumberVariants("21999990000");

    expect(ddd21.every(value => !ddd11.includes(value))).toBe(true);
    expect([...ddd11, ...ddd21].every(value => value.length >= 10)).toBe(true);
  });

  it("never produces last-8-digit or DDD-less variants", () => {
    const variants = brazilNumberVariants("5511999990000");

    expect(variants).not.toContain("99990000");
    expect(variants).not.toContain("999990000");
  });

  it("returns no variants for non canonicalizable input", () => {
    expect(brazilNumberVariants("999990000")).toEqual([]);
    expect(brazilNumberVariants("120363000000000000@g.us")).toEqual([]);
    expect(brazilNumberVariants("100000000000000@lid")).toEqual([]);
    expect(brazilNumberVariants("555511999990000")).toEqual([]);
    expect(brazilNumberVariants("447700900000")).toEqual([]);
  });
});

describe("contactNumberLookupValues", () => {
  it("uses the variants for canonicalizable numbers", () => {
    expect(contactNumberLookupValues("11999990000")).toEqual(
      brazilNumberVariants("11999990000")
    );
  });

  it("falls back to the exact value otherwise", () => {
    expect(contactNumberLookupValues("999990000")).toEqual(["999990000"]);
    expect(
      contactNumberLookupValues("5511999990000", { isGroup: true })
    ).toEqual(["5511999990000"]);
  });
});
