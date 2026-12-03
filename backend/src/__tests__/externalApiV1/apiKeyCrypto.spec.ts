import crypto from "crypto";
import {
  extractBearerApiKey,
  generateApiKeyToken,
  hashApiKey,
  isWellFormedApiKey,
  safeHashEqual,
  tokenPrefixOf
} from "../../services/ApiKeyServices/apiKeyCrypto";

describe("api key crypto", () => {
  it("generates ewk_ tokens with 256-bit secrets, prefix and hash", () => {
    const { token, tokenPrefix, tokenHash } = generateApiKeyToken();
    expect(token).toMatch(/^ewk_[A-Za-z0-9_-]{43}$/);
    expect(isWellFormedApiKey(token)).toBe(true);
    expect(tokenPrefix).toBe(token.slice(0, 12));
    expect(tokenPrefixOf(token)).toBe(tokenPrefix);
    expect(tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(tokenHash).not.toContain(token.slice(4));
  });

  it("never repeats tokens", () => {
    const tokens = new Set(
      Array.from({ length: 200 }, () => generateApiKeyToken().token)
    );
    expect(tokens.size).toBe(200);
  });

  it("hashes deterministically with HMAC-SHA256 and the configured pepper", () => {
    const previous = process.env.API_KEY_PEPPER;
    process.env.API_KEY_PEPPER = "pepper-a";
    const token = generateApiKeyToken().token;
    const expected = crypto
      .createHmac("sha256", "pepper-a")
      .update(token)
      .digest("hex");
    expect(hashApiKey(token)).toBe(expected);
    expect(hashApiKey(token)).toBe(hashApiKey(token));
    process.env.API_KEY_PEPPER = "pepper-b";
    expect(hashApiKey(token)).not.toBe(expected);
    if (previous === undefined) delete process.env.API_KEY_PEPPER;
    else process.env.API_KEY_PEPPER = previous;
  });

  it("compares hashes with crypto.timingSafeEqual", () => {
    const spy = jest.spyOn(crypto, "timingSafeEqual");
    const hash = hashApiKey(generateApiKeyToken().token);
    expect(safeHashEqual(hash, hash)).toBe(true);
    expect(spy).toHaveBeenCalled();
    expect(safeHashEqual(hash, `${hash.slice(0, 63)}0`)).toBe(
      hash.endsWith("0")
    );
    expect(safeHashEqual(hash, hash.slice(1))).toBe(false);
    expect(safeHashEqual("", "")).toBe(false);
    spy.mockRestore();
  });

  it("only accepts well-formed Bearer ewk_ tokens", () => {
    const { token } = generateApiKeyToken();
    expect(extractBearerApiKey(`Bearer ${token}`)).toBe(token);
    expect(extractBearerApiKey(`bearer ${token}`)).toBe(token);
    expect(extractBearerApiKey(undefined)).toBeNull();
    expect(extractBearerApiKey(token)).toBeNull();
    expect(extractBearerApiKey("Bearer eyJhbGciOi.jwt.token")).toBeNull();
    expect(extractBearerApiKey(`Bearer ${token}x`)).toBeNull();
    expect(extractBearerApiKey(`Basic ${token}`)).toBeNull();
  });
});
