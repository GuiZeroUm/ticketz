/* eslint-disable @typescript-eslint/no-explicit-any */
import express from "express";
import "express-async-errors";
import request from "supertest";
import ApiKey from "../../models/ApiKey";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import AppError from "../../errors/AppError";
import CreateApiKeyService from "../../services/ApiKeyServices/CreateApiKeyService";
import ListApiKeysService from "../../services/ApiKeyServices/ListApiKeysService";
import RevokeApiKeyService from "../../services/ApiKeyServices/RevokeApiKeyService";
import { hashApiKey } from "../../services/ApiKeyServices/apiKeyCrypto";
import apiKeyRoutes from "../../routes/apiKeyRoutes";

jest.mock("../../models/ApiKey", () => ({
  __esModule: true,
  default: { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn() }
}));
jest.mock("../../models/User", () => ({
  __esModule: true,
  default: { findByPk: jest.fn() }
}));
jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: { count: jest.fn() }
}));
// Sessao JWT simulada: o header x-test-user escolhe o usuario logado.
jest.mock("../../middleware/isAuth", () => ({
  __esModule: true,
  ensureCompanyActive: jest.fn(),
  default: (req: any, _res: any, next: any) => {
    const [id, companyId] = String(req.headers["x-test-user"]).split(":");
    req.user = { id, companyId: Number(companyId), profile: "admin" };
    next();
  }
}));

const USERS: Record<number, any> = {
  1: { id: 1, profile: "admin", super: true, companyId: 1 },
  2: { id: 2, profile: "admin", super: false, companyId: 10 },
  3: { id: 3, profile: "user", super: false, companyId: 10 },
  4: { id: 4, profile: "admin", super: true, companyId: 10 },
  6: { id: 6, profile: "admin", super: false, companyId: 1 }
};

const NOW = new Date("2026-12-03T12:00:00Z");

const app = express();
app.use(express.json());
app.use(apiKeyRoutes);
app.use((err: any, _req: any, res: any, _next: any) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  return res.status(500).json({ error: String(err) });
});

describe("api key management services", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.MASTER_COMPANY_ID;
    (User.findByPk as jest.Mock).mockImplementation(async id => USERS[id]);
    (ApiKey.create as jest.Mock).mockImplementation(async data => ({
      id: 50,
      createdAt: NOW,
      updatedAt: NOW,
      lastUsedAt: null,
      revokedAt: null,
      ...data
    }));
    (Whatsapp.count as jest.Mock).mockResolvedValue(0);
  });

  const create = (userId: number, companyId: number, body: any) =>
    CreateApiKeyService({
      requestUserId: userId,
      companyId,
      now: NOW,
      ...body
    });

  it("returns the token once and stores only its hash and prefix", async () => {
    const result = await create(3, 10, { name: "bot" });
    const stored = (ApiKey.create as jest.Mock).mock.calls[0][0];
    expect(result.token).toMatch(/^ewk_/);
    expect(stored.tokenHash).toBe(hashApiKey(result.token));
    expect(stored.tokenPrefix).toBe(result.token.slice(0, 12));
    expect(stored).not.toHaveProperty("token");
    expect(stored).toMatchObject({ userId: 3, companyId: 10, role: "user" });
    expect(result.apiKey).not.toHaveProperty("tokenHash");
    expect(JSON.stringify(result.apiKey)).not.toContain(result.token);
  });

  it("lets a user create only user keys", async () => {
    await expect(
      create(3, 10, { name: "x", role: "admin" })
    ).rejects.toMatchObject({ statusCode: 403 });
    await expect(
      create(3, 10, { name: "x", role: "superadmin" })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("lets an admin create admin/user keys but not superadmin", async () => {
    await expect(
      create(2, 10, { name: "x", role: "admin" })
    ).resolves.toBeTruthy();
    await expect(
      create(2, 10, { name: "x", role: "user" })
    ).resolves.toBeTruthy();
    await expect(
      create(2, 10, { name: "x", role: "superadmin" })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("refuses superadmin keys to a super flag outside the master company", async () => {
    await expect(
      create(4, 10, { name: "x", role: "superadmin" })
    ).rejects.toMatchObject({ statusCode: 403 });
    await expect(
      create(4, 10, { name: "x", role: "admin" })
    ).resolves.toBeTruthy();
  });

  it("lets only the real platform super create superadmin keys (max 30 days)", async () => {
    const result = await create(1, 1, { name: "ops", role: "superadmin" });
    expect(result.apiKey.role).toBe("superadmin");
    expect(new Date(result.apiKey.expiresAt).getTime()).toBe(
      NOW.getTime() + 30 * 86400000
    );
    await expect(
      create(1, 1, {
        name: "ops",
        role: "superadmin",
        expiresAt: "2027-06-01T00:00:00Z"
      })
    ).rejects.toMatchObject({ message: "ERR_API_KEY_EXPIRATION_TOO_LONG" });
  });

  it("validates role, name, expiration and connections of the company", async () => {
    await expect(
      create(2, 10, { name: "x", role: "root" })
    ).rejects.toMatchObject({
      message: "ERR_API_KEY_INVALID_ROLE"
    });
    await expect(create(2, 10, { name: " " })).rejects.toMatchObject({
      message: "ERR_API_KEY_INVALID_NAME"
    });
    await expect(
      create(2, 10, { name: "x", expiresAt: "2020-01-01" })
    ).rejects.toMatchObject({ message: "ERR_API_KEY_INVALID_EXPIRATION" });
    (Whatsapp.count as jest.Mock).mockResolvedValue(1);
    await expect(
      create(2, 10, { name: "x", allowedWhatsappIds: [7, 8] })
    ).rejects.toMatchObject({ message: "ERR_API_KEY_INVALID_WHATSAPP" });
    expect((Whatsapp.count as jest.Mock).mock.calls[0][0].where.companyId).toBe(
      10
    );
  });

  it("refuses when the session user does not belong to the company", async () => {
    await expect(create(2, 20, { name: "x" })).rejects.toMatchObject({
      statusCode: 403
    });
  });

  it("lists without tokenHash; a user only sees own keys", async () => {
    (ApiKey.findAll as jest.Mock).mockResolvedValue([
      {
        id: 1,
        name: "a",
        role: "user",
        companyId: 10,
        userId: 3,
        tokenHash: "h"
      }
    ]);
    const list = await ListApiKeysService(3, 10);
    const query = (ApiKey.findAll as jest.Mock).mock.calls[0][0];
    expect(query.where).toEqual({ companyId: 10, userId: 3 });
    expect(query.attributes).toEqual({ exclude: ["tokenHash"] });
    expect(list[0]).not.toHaveProperty("tokenHash");
    await ListApiKeysService(2, 10);
    expect((ApiKey.findAll as jest.Mock).mock.calls[1][0].where).toEqual({
      companyId: 10
    });
  });

  it("revokes with revokedAt scoped by company", async () => {
    const update = jest.fn();
    (ApiKey.findOne as jest.Mock).mockResolvedValue({
      id: 5,
      role: "user",
      userId: 3,
      companyId: 10,
      revokedAt: null,
      update
    });
    await RevokeApiKeyService(5, 2, 10, NOW);
    expect((ApiKey.findOne as jest.Mock).mock.calls[0][0].where).toEqual({
      id: 5,
      companyId: 10
    });
    expect(update).toHaveBeenCalledWith({ revokedAt: NOW });
  });

  it("does not let a user revoke another user's key", async () => {
    (ApiKey.findOne as jest.Mock).mockResolvedValue({
      id: 5,
      role: "user",
      userId: 2,
      companyId: 10,
      update: jest.fn()
    });
    await expect(RevokeApiKeyService(5, 3, 10)).rejects.toMatchObject({
      statusCode: 403
    });
  });

  it("does not revoke a key of another company (404)", async () => {
    (ApiKey.findOne as jest.Mock).mockResolvedValue(null);
    await expect(RevokeApiKeyService(5, 2, 10)).rejects.toMatchObject({
      statusCode: 404
    });
  });

  it("does not let an admin revoke a superadmin key", async () => {
    (ApiKey.findOne as jest.Mock).mockResolvedValue({
      id: 5,
      role: "superadmin",
      userId: 1,
      companyId: 1,
      update: jest.fn()
    });
    await expect(RevokeApiKeyService(5, 6, 1)).rejects.toMatchObject({
      statusCode: 403,
      message: "ERR_NO_PERMISSION"
    });
    await expect(RevokeApiKeyService(5, 1, 1)).resolves.toMatchObject({
      id: 5
    });
  });

  describe("/api-keys routes (session JWT)", () => {
    it("POST returns 201 with { apiKey, token } and no-store", async () => {
      const res = await request(app)
        .post("/api-keys")
        .set("x-test-user", "2:10")
        .send({ name: "crm", role: "admin" });
      expect(res.status).toBe(201);
      expect(res.body.token).toMatch(/^ewk_/);
      expect(res.body.apiKey.tokenHash).toBeUndefined();
      expect(res.headers["cache-control"]).toBe("no-store");
    });

    it("POST superadmin by an admin session is 403", async () => {
      const res = await request(app)
        .post("/api-keys")
        .set("x-test-user", "2:10")
        .send({ name: "crm", role: "superadmin" });
      expect(res.status).toBe(403);
    });

    it("rejects a foreign companyId in the body", async () => {
      const res = await request(app)
        .post("/api-keys")
        .set("x-test-user", "2:10")
        .send({ name: "crm", companyId: 20 });
      expect(res.status).toBe(403);
      expect(res.body.error).toBe("ERR_TARGET_COMPANY_FORBIDDEN");
    });

    it("GET lists and DELETE revokes", async () => {
      (ApiKey.findAll as jest.Mock).mockResolvedValue([]);
      const list = await request(app)
        .get("/api-keys")
        .set("x-test-user", "2:10");
      expect(list.status).toBe(200);
      expect(list.body).toEqual({ apiKeys: [] });
      (ApiKey.findOne as jest.Mock).mockResolvedValue({
        id: 5,
        role: "user",
        userId: 3,
        companyId: 10,
        update: jest.fn()
      });
      const del = await request(app)
        .delete("/api-keys/5")
        .set("x-test-user", "2:10");
      expect(del.status).toBe(200);
      expect(del.body.apiKey.id).toBe(5);
    });
  });
});
