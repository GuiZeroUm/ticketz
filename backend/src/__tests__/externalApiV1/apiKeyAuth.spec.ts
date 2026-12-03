/* eslint-disable @typescript-eslint/no-explicit-any */
import ApiKey from "../../models/ApiKey";
import User from "../../models/User";
import ValidateApiKeyService from "../../services/ApiKeyServices/ValidateApiKeyService";
import {
  generateApiKeyToken,
  hashApiKey
} from "../../services/ApiKeyServices/apiKeyCrypto";
import {
  apiCompanyLimiter,
  apiKeyLimiter,
  FixedWindowRateLimiter
} from "../../services/ApiKeyServices/rateLimiter";
import touchLastUsed, {
  resetTouchThrottle
} from "../../services/ApiKeyServices/touchLastUsed";
import apiKeyAuth, {
  rejectForeignCompany,
  requireApiRole
} from "../../middleware/apiKeyAuth";
import { ensureCompanyActive } from "../../middleware/isAuth";

jest.mock("../../models/ApiKey", () => ({
  __esModule: true,
  default: { findOne: jest.fn(), update: jest.fn() }
}));
jest.mock("../../models/User", () => ({
  __esModule: true,
  default: { findByPk: jest.fn() }
}));
jest.mock("../../middleware/isAuth", () => ({
  __esModule: true,
  ensureCompanyActive: jest.fn(),
  default: jest.fn()
}));

const flush = () => new Promise(resolve => setImmediate(resolve));

const makeKey = (overrides: Record<string, unknown> = {}) => {
  const { token, tokenHash, tokenPrefix } = generateApiKeyToken();
  return {
    token,
    key: {
      id: 9,
      name: "integration",
      companyId: 10,
      userId: 100,
      role: "user",
      tokenHash,
      tokenPrefix,
      scopes: null,
      allowedWhatsappIds: null,
      expiresAt: null,
      revokedAt: null,
      ...overrides
    }
  };
};

const setup = (key: any, user: any) => {
  (ApiKey.findOne as jest.Mock).mockResolvedValue(key);
  (User.findByPk as jest.Mock).mockResolvedValue(user);
};

const runMiddleware = async (
  token: string | null,
  extra: Record<string, any> = {}
) => {
  const req: any = {
    headers: token ? { authorization: `Bearer ${token}` } : {},
    query: {},
    body: {},
    ...extra
  };
  const res: any = { setHeader: jest.fn() };
  const next = jest.fn();
  try {
    await apiKeyAuth(req, res, next);
    return { req, res, next, error: null };
  } catch (error) {
    return { req, res, next, error };
  }
};

describe("ValidateApiKeyService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.MASTER_COMPANY_ID;
  });

  it("looks the key up by hash and accepts a valid user key", async () => {
    const { token, key } = makeKey();
    setup(key, { id: 100, profile: "user", super: false, companyId: 10 });
    const ctx = await ValidateApiKeyService(token);
    expect(ApiKey.findOne).toHaveBeenCalledWith({
      where: { tokenHash: hashApiKey(token) }
    });
    expect(ctx.effectiveRole).toBe("user");
  });

  it("rejects unknown tokens with 401", async () => {
    setup(null, null);
    await expect(
      ValidateApiKeyService(generateApiKeyToken().token)
    ).rejects.toMatchObject({
      statusCode: 401,
      message: "ERR_API_KEY_INVALID"
    });
  });

  it("rejects a record whose stored hash does not match (timing-safe)", async () => {
    const { token, key } = makeKey({ tokenHash: "0".repeat(64) });
    setup(key, { id: 100, profile: "user", companyId: 10 });
    await expect(ValidateApiKeyService(token)).rejects.toMatchObject({
      statusCode: 401
    });
  });

  it("rejects revoked keys with 401", async () => {
    const { token, key } = makeKey({ revokedAt: new Date() });
    setup(key, { id: 100, profile: "user", companyId: 10 });
    await expect(ValidateApiKeyService(token)).rejects.toMatchObject({
      statusCode: 401,
      message: "ERR_API_KEY_REVOKED"
    });
  });

  it("rejects expired keys (expiresAt <= now) with 401", async () => {
    const now = new Date("2026-12-03T10:00:00Z");
    const { token, key } = makeKey({ expiresAt: now });
    setup(key, { id: 100, profile: "user", companyId: 10 });
    await expect(ValidateApiKeyService(token, now)).rejects.toMatchObject({
      statusCode: 401,
      message: "ERR_API_KEY_EXPIRED"
    });
    const future = makeKey({ expiresAt: new Date("2026-12-04T00:00:00Z") });
    setup(future.key, { id: 100, profile: "user", companyId: 10 });
    await expect(
      ValidateApiKeyService(future.token, now)
    ).resolves.toBeTruthy();
  });

  it("rejects when the owner moved to another company", async () => {
    const { token, key } = makeKey();
    setup(key, { id: 100, profile: "user", companyId: 11 });
    await expect(ValidateApiKeyService(token)).rejects.toMatchObject({
      statusCode: 401
    });
  });

  it("accepts a superadmin key only for the real platform super", async () => {
    const { token, key } = makeKey({ role: "superadmin", companyId: 1 });
    setup(key, { id: 5, profile: "admin", super: true, companyId: 1 });
    await expect(ValidateApiKeyService(token)).resolves.toMatchObject({
      effectiveRole: "superadmin"
    });
  });

  it("returns 403 ERR_API_KEY_ROLE_REVOKED when the owner lost super", async () => {
    const { token, key } = makeKey({ role: "superadmin", companyId: 1 });
    setup(key, { id: 5, profile: "admin", super: false, companyId: 1 });
    await expect(ValidateApiKeyService(token)).rejects.toMatchObject({
      statusCode: 403,
      message: "ERR_API_KEY_ROLE_REVOKED"
    });
  });

  it("treats super outside the master company as not superadmin", async () => {
    const { token, key } = makeKey({ role: "superadmin", companyId: 7 });
    setup(key, { id: 5, profile: "admin", super: true, companyId: 7 });
    await expect(ValidateApiKeyService(token)).rejects.toMatchObject({
      message: "ERR_API_KEY_ROLE_REVOKED"
    });
  });

  it("honours MASTER_COMPANY_ID for superadmin", async () => {
    process.env.MASTER_COMPANY_ID = "3";
    const ok = makeKey({ role: "superadmin", companyId: 3 });
    setup(ok.key, { id: 5, profile: "admin", super: true, companyId: 3 });
    await expect(ValidateApiKeyService(ok.token)).resolves.toBeTruthy();
    const old = makeKey({ role: "superadmin", companyId: 1 });
    setup(old.key, { id: 6, profile: "admin", super: true, companyId: 1 });
    await expect(ValidateApiKeyService(old.token)).rejects.toMatchObject({
      message: "ERR_API_KEY_ROLE_REVOKED"
    });
  });

  it("fails closed when an admin key's owner was demoted to user", async () => {
    const { token, key } = makeKey({ role: "admin" });
    setup(key, { id: 100, profile: "user", super: false, companyId: 10 });
    await expect(ValidateApiKeyService(token)).rejects.toMatchObject({
      statusCode: 403,
      message: "ERR_API_KEY_ROLE_REVOKED"
    });
  });

  it("keeps a user key as user even when the owner is admin (min role)", async () => {
    const { token, key } = makeKey({ role: "user" });
    setup(key, { id: 100, profile: "admin", super: false, companyId: 10 });
    await expect(ValidateApiKeyService(token)).resolves.toMatchObject({
      effectiveRole: "user"
    });
  });
});

describe("apiKeyAuth middleware", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    apiKeyLimiter.reset();
    apiCompanyLimiter.reset();
    resetTouchThrottle();
    (ApiKey.update as jest.Mock).mockResolvedValue([1]);
  });

  it("returns 401 when the header is missing or not an ewk_ key", async () => {
    expect((await runMiddleware(null)).error).toMatchObject({
      statusCode: 401,
      message: "ERR_API_KEY_MISSING"
    });
    const jwt = await runMiddleware(null, {
      headers: { authorization: "Bearer a.b.c" }
    });
    expect(jwt.error).toMatchObject({
      statusCode: 401,
      message: "ERR_API_KEY_INVALID"
    });
  });

  it("populates req.user/companyId/apiKey with the effective role", async () => {
    const { token, key } = makeKey({ role: "user" });
    setup(key, { id: 100, profile: "admin", super: false, companyId: 10 });
    const { req, next, error } = await runMiddleware(token);
    expect(error).toBeNull();
    expect(next).toHaveBeenCalled();
    expect(ensureCompanyActive).toHaveBeenCalledWith(10);
    expect(req.user).toEqual({
      id: "100",
      profile: "user",
      isSuper: false,
      companyId: 10
    });
    expect(req.companyId).toBe(10);
    expect(req.apiKey).toMatchObject({ id: 9, effectiveRole: "user" });
    expect(JSON.stringify(req.apiKey)).not.toContain(key.tokenHash);
  });

  it("updates lastUsedAt asynchronously and throttled", async () => {
    const { token, key } = makeKey();
    setup(key, { id: 100, profile: "user", companyId: 10 });
    await runMiddleware(token);
    await runMiddleware(token);
    await flush();
    expect(ApiKey.update).toHaveBeenCalledTimes(1);
    expect(
      (ApiKey.update as jest.Mock).mock.calls[0][0].lastUsedAt
    ).toBeInstanceOf(Date);
    expect((ApiKey.update as jest.Mock).mock.calls[0][1]).toEqual({
      where: { id: 9 }
    });
  });

  it("does not break the request when lastUsedAt fails", async () => {
    (ApiKey.update as jest.Mock).mockRejectedValue(new Error("db down"));
    const { token, key } = makeKey();
    setup(key, { id: 100, profile: "user", companyId: 10 });
    const { next, error } = await runMiddleware(token);
    await flush();
    expect(error).toBeNull();
    expect(next).toHaveBeenCalled();
    resetTouchThrottle();
    (ApiKey.update as jest.Mock).mockImplementation(() => {
      throw new Error("sync failure");
    });
    await expect(touchLastUsed(9)).resolves.toBeUndefined();
  });

  it("rate-limits per key with 429 and Retry-After", async () => {
    const { token, key } = makeKey();
    setup(key, { id: 100, profile: "user", companyId: 10 });
    let last: any;
    for (let i = 0; i < 121; i += 1) {
      last = await runMiddleware(token);
    }
    expect(last.error).toMatchObject({
      statusCode: 429,
      message: "ERR_API_RATE_LIMIT"
    });
    expect(last.res.setHeader).toHaveBeenCalledWith(
      "Retry-After",
      expect.any(String)
    );
  });

  it("rejects a foreign companyId in query, body or header with 403", async () => {
    const { token, key } = makeKey({ role: "admin" });
    setup(key, { id: 100, profile: "admin", companyId: 10 });
    const query = await runMiddleware(token, { query: { companyId: "11" } });
    expect(query.error).toMatchObject({
      statusCode: 403,
      message: "ERR_TARGET_COMPANY_FORBIDDEN"
    });
    const body = await runMiddleware(token, { body: { companyId: 11 } });
    expect(body.error).toMatchObject({ statusCode: 403 });
    const header = await runMiddleware(token, {
      headers: {
        authorization: `Bearer ${token}`,
        "x-target-company-id": "11"
      }
    });
    expect(header.error).toMatchObject({ statusCode: 403 });
    const own = await runMiddleware(token, { body: { companyId: 10 } });
    expect(own.error).toBeNull();
  });

  it("rejectForeignCompany also runs after multipart parsing", () => {
    const req: any = {
      apiKey: { companyId: 10 },
      query: {},
      headers: {},
      body: { companyId: "12" }
    };
    expect(() => rejectForeignCompany(req, {} as any, jest.fn())).toThrow(
      expect.objectContaining({ statusCode: 403 })
    );
  });
});

describe("requireApiRole", () => {
  const run = (effectiveRole: string, minimum: any, scopes: any = null) => {
    const next = jest.fn();
    const req: any = { apiKey: { effectiveRole, scopes } };
    try {
      requireApiRole(minimum, "tickets:read")(req, {} as any, next);
      return { next: next.mock.calls.length, error: null };
    } catch (error) {
      return { next: 0, error };
    }
  };

  it("enforces user < admin < superadmin", () => {
    expect(run("user", "user").next).toBe(1);
    expect(run("user", "admin").error).toMatchObject({ statusCode: 403 });
    expect(run("admin", "admin").next).toBe(1);
    expect(run("admin", "superadmin").error).toMatchObject({
      statusCode: 403
    });
    expect(run("superadmin", "superadmin").next).toBe(1);
    expect(run("superadmin", "user").next).toBe(1);
  });

  it("restricts by scopes only when the key declares them", () => {
    expect(run("admin", "user", ["contacts:read"]).error).toMatchObject({
      statusCode: 403,
      message: "ERR_INSUFFICIENT_SCOPE"
    });
    expect(run("admin", "user", ["tickets:*"]).next).toBe(1);
    expect(run("admin", "user", ["*"]).next).toBe(1);
    expect(run("admin", "user", []).next).toBe(1);
  });
});

describe("FixedWindowRateLimiter", () => {
  it("opens a clean window after it expires", () => {
    let now = 0;
    const limiter = new FixedWindowRateLimiter(2, 1000, () => now);
    expect(limiter.hit("a").allowed).toBe(true);
    expect(limiter.hit("a").allowed).toBe(true);
    expect(limiter.hit("a").allowed).toBe(false);
    expect(limiter.hit("b").allowed).toBe(true);
    now = 1000;
    expect(limiter.hit("a")).toMatchObject({ allowed: true, remaining: 1 });
  });
});
