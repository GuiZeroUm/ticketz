/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from "crypto";
import express from "express";
import "express-async-errors";
import request from "supertest";
import mcpRoutes from "../../routes/mcpRoutes";
import ApiKey from "../../models/ApiKey";
import User from "../../models/User";
import Company from "../../models/Company";
import Contact from "../../models/Contact";
import McpAudit from "../../models/McpAudit";
import AppError from "../../errors/AppError";
import { validateAccessToken } from "../../services/McpServices/OAuthService";
import {
  generateApiKeyToken,
  hashApiKey
} from "../../services/ApiKeyServices/apiKeyCrypto";
import {
  apiCompanyLimiter,
  apiKeyLimiter
} from "../../services/ApiKeyServices/rateLimiter";
import { resetTouchThrottle } from "../../services/ApiKeyServices/touchLastUsed";
import { LEGACY_TOOLS } from "../../services/McpServices/toolSchemas";
import ListCompaniesService from "../../services/CompanyService/ListCompaniesService";
import * as ContactController from "../../controllers/ContactController";

jest.mock("../../middleware/isAuth", () => ({
  __esModule: true,
  ensureCompanyActive: jest.fn().mockResolvedValue(undefined),
  default: jest.fn()
}));
jest.mock("../../middleware/isCompliant", () => ({
  __esModule: true,
  default: (_req: any, _res: any, next: any) => next()
}));
jest.mock("../../services/McpServices/OAuthService", () => ({
  __esModule: true,
  ...jest.requireActual("../../services/McpServices/OAuthService"),
  validateAccessToken: jest.fn()
}));
jest.mock("../../services/CompanyService/ListCompaniesService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../../controllers/ContactController", () => ({
  store: jest.fn(),
  show: jest.fn(),
  update: jest.fn(),
  remove: jest.fn((_req: any, res: any) => res.json({ ok: true }))
}));
jest.mock("../../libs/socket", () => {
  const chain: any = { emit: jest.fn() };
  chain.to = jest.fn(() => chain);
  return { getIO: () => chain };
});
jest.mock("../../helpers/CheckSettings", () => ({
  __esModule: true,
  GetCompanySetting: jest.fn().mockResolvedValue("individual"),
  default: jest.fn().mockResolvedValue("")
}));
jest.mock("../../services/TranslationServices/i18nService", () => ({
  __esModule: true,
  _t: (text: string) => text,
  i18n: { t: (text: string) => text },
  i18nReady: Promise.resolve(),
  getUniqueLanguages: jest.fn().mockResolvedValue([]),
  initializeI18n: jest.fn().mockResolvedValue(undefined),
  reloadTranslations: jest.fn().mockResolvedValue(undefined),
  updateDefaultLanguage: jest.fn()
}));

const app = express();
app.use(express.json());
app.use(mcpRoutes);
app.use((error: any, _req: any, res: any, _next: any) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  return res.status(500).json({ error: "ERR_INTERNAL" });
});

type Role = "user" | "admin" | "superadmin";

type KeyFixture = {
  token: string;
  key: Record<string, any>;
  user: Record<string, any>;
};

const USERS: Record<Role, Record<string, any>> = {
  user: { id: 20, name: "Agent", profile: "user", super: false, companyId: 2 },
  admin: { id: 21, name: "Boss", profile: "admin", super: false, companyId: 2 },
  superadmin: {
    id: 1,
    name: "Root",
    profile: "admin",
    super: true,
    companyId: 1
  }
};

let current: KeyFixture;

const makeKey = (
  role: Role,
  overrides: Record<string, any> = {},
  userOverrides: Record<string, any> = {}
): KeyFixture => {
  const { token } = generateApiKeyToken();
  const user = { ...USERS[role], ...userOverrides };
  const key = {
    id: role === "user" ? 100 : role === "admin" ? 101 : 102,
    name: `${role} key`,
    companyId: user.companyId,
    userId: user.id,
    role,
    tokenHash: hashApiKey(token),
    scopes: null,
    allowedWhatsappIds: null,
    revokedAt: null,
    expiresAt: null,
    ...overrides
  };
  current = { token, key, user };
  return current;
};

const rpc = (
  token: string,
  body: Record<string, unknown> | Record<string, unknown>[]
) =>
  request(app)
    .post("/mcp")
    .set("Authorization", `Bearer ${token}`)
    .set("Content-Type", "application/json")
    .set("Accept", "application/json, text/event-stream")
    .send(body);

const listTools = async (token: string): Promise<string[]> => {
  const res = await rpc(token, { jsonrpc: "2.0", id: 1, method: "tools/list" });
  expect(res.status).toBe(200);
  return res.body.result.tools.map((tool: { name: string }) => tool.name);
};

const callTool = (
  token: string,
  name: string,
  args: Record<string, unknown> = {}
) =>
  rpc(token, {
    jsonrpc: "2.0",
    id: 7,
    method: "tools/call",
    params: { name, arguments: args }
  });

// Catalogo publicado na documentacao do servidor MCP, por papel.
const DOC_USER_TOOLS = [
  "get_espaco_whats_context",
  "get_me",
  "list_tickets",
  "get_ticket",
  "create_ticket",
  "update_ticket",
  "list_conversations",
  "read_conversation",
  "read_conversations",
  "list_ticket_messages",
  "send_message",
  "send_template_message",
  "edit_message",
  "delete_message",
  "forward_message",
  "list_chats",
  "read_chat",
  "create_chat",
  "send_chat_message",
  "list_contacts",
  "get_contact",
  "create_contact",
  "update_contact",
  "list_schedules",
  "preview_schedule",
  "create_schedule",
  "update_schedule",
  "delete_schedule",
  "list_queues",
  "list_tags",
  "list_quick_messages",
  "create_quick_message",
  "update_quick_message",
  "delete_quick_message",
  "list_whatsapps"
];
const DOC_ADMIN_TOOLS = [
  "get_conversation_stats",
  "get_attendant_metrics",
  "delete_contact",
  "create_queue",
  "update_queue",
  "delete_queue",
  "list_queue_options",
  "save_queue_option",
  "get_queue_flow",
  "update_queue_flow",
  "create_tag",
  "update_tag",
  "delete_tag",
  "get_whatsapp",
  "list_users",
  "create_user",
  "update_user",
  "delete_user",
  "list_settings",
  "update_setting"
];
// Cobertura extra exigida pela issue (excluir ticket, CRUD de opcoes,
// atualizar conexao sanitizada), ainda fora da tabela da documentacao.
const EXTRA_ADMIN_TOOLS = [
  "delete_ticket",
  "delete_queue_option",
  "update_whatsapp"
];
const DOC_SUPER_TOOLS = [
  "list_companies",
  "get_company",
  "create_company",
  "update_company",
  "delete_company",
  "list_plans",
  "create_plan",
  "update_plan",
  "delete_plan"
];

let audit: jest.SpyInstance;
let timingSafeEqual: jest.SpyInstance;
const validateOAuth = validateAccessToken as jest.MockedFunction<
  typeof validateAccessToken
>;

beforeEach(() => {
  process.env.MASTER_COMPANY_ID = "1";
  apiKeyLimiter.reset();
  apiCompanyLimiter.reset();
  resetTouchThrottle();
  jest.clearAllMocks();
  audit = jest.spyOn(McpAudit, "create").mockResolvedValue(undefined as any);
  timingSafeEqual = jest.spyOn(crypto, "timingSafeEqual");
  jest
    .spyOn(ApiKey, "findOne")
    .mockImplementation((async (options: any) =>
      options?.where?.tokenHash === current?.key.tokenHash
        ? current.key
        : null) as any);
  jest
    .spyOn(ApiKey, "findByPk")
    .mockImplementation((async () => current.key) as any);
  jest.spyOn(ApiKey, "update").mockResolvedValue([1] as any);
  jest
    .spyOn(User, "findByPk")
    .mockImplementation((async () => current.user) as any);
  jest.spyOn(Company, "findByPk").mockResolvedValue({
    id: 2,
    name: "Tenant",
    status: true,
    whatsappMode: "normal",
    timezone: "America/Sao_Paulo"
  } as any);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("POST /mcp with Authorization: Bearer ewk_", () => {
  it("authenticates the key, compares the hash in constant time and touches lastUsedAt", async () => {
    const { token } = makeKey("user");
    await listTools(token);
    expect(timingSafeEqual).toHaveBeenCalled();
    expect(ApiKey.findOne).toHaveBeenCalledWith({
      where: { tokenHash: hashApiKey(token) }
    });
    expect(ApiKey.update).toHaveBeenCalledWith(
      { lastUsedAt: expect.any(Date) },
      { where: { id: 100 } }
    );
  });

  it("rejects a revoked key with 401 without triggering OAuth discovery", async () => {
    const { token } = makeKey("admin", { revokedAt: new Date() });
    const raw = await rpc(token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(raw.status).toBe(401);
    expect(raw.body).toEqual({ error: "ERR_API_KEY_REVOKED" });
    expect(raw.headers["www-authenticate"]).toBe(
      'Bearer error="invalid_token"'
    );
    expect(validateOAuth).not.toHaveBeenCalled();
  });

  it("rejects an expired key with 401", async () => {
    const { token } = makeKey("user", {
      expiresAt: new Date(Date.now() - 1000)
    });
    const res = await rpc(token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "ERR_API_KEY_EXPIRED" });
  });

  it("rejects an unknown or malformed ewk_ token with 401", async () => {
    makeKey("user");
    const other = generateApiKeyToken().token;
    const unknown = await rpc(other, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual({ error: "ERR_API_KEY_INVALID" });
    const malformed = await rpc("ewk_short", {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(malformed.status).toBe(401);
    expect(malformed.body).toEqual({ error: "ERR_API_KEY_INVALID" });
  });

  it("fails closed with 403 ERR_API_KEY_ROLE_REVOKED when the admin owner was demoted", async () => {
    const { token } = makeKey("admin", {}, { profile: "user" });
    const res = await rpc(token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "ERR_API_KEY_ROLE_REVOKED" });
  });

  it("fails closed when the superadmin owner lost the super flag", async () => {
    const { token } = makeKey("superadmin", {}, { super: false });
    const res = await rpc(token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "ERR_API_KEY_ROLE_REVOKED" });
  });

  it("never grants superadmin to a super=true user outside the master company", async () => {
    const { token } = makeKey("superadmin", { companyId: 5 }, { companyId: 5 });
    const res = await rpc(token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "ERR_API_KEY_ROLE_REVOKED" });
  });

  it("applies the per-key rate limit with Retry-After", async () => {
    const { token } = makeKey("user");
    for (let i = 0; i < 120; i += 1) apiKeyLimiter.hit("key:100");
    const res = await rpc(token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(res.status).toBe(429);
    expect(res.body).toEqual({ error: "ERR_API_RATE_LIMIT" });
    expect(Number(res.headers["retry-after"])).toBeGreaterThan(0);
  });

  it("applies the per-company rate limit", async () => {
    const { token } = makeKey("user");
    for (let i = 0; i < 600; i += 1) apiCompanyLimiter.hit("company:2");
    const res = await rpc(token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(res.status).toBe(429);
  });

  it("rejects a foreign company in the X-Company-Id header", async () => {
    const { token } = makeKey("admin");
    const res = await rpc(token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    }).set("X-Company-Id", "9");
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "ERR_TARGET_COMPANY_FORBIDDEN" });
  });
});

describe("tools/list filtered by effective role", () => {
  it("user key sees exactly the documented user tools", async () => {
    const tools = await listTools(makeKey("user").token);
    expect(tools.sort()).toEqual([...DOC_USER_TOOLS].sort());
    expect(tools).toHaveLength(35);
  });

  it("admin key sees user + admin tools and never a superadmin tool", async () => {
    const tools = await listTools(makeKey("admin").token);
    expect(tools.sort()).toEqual(
      [...DOC_USER_TOOLS, ...DOC_ADMIN_TOOLS, ...EXTRA_ADMIN_TOOLS].sort()
    );
    DOC_SUPER_TOOLS.forEach(name => expect(tools).not.toContain(name));
    expect(tools).toHaveLength(58);
  });

  it("superadmin key of the master company sees every tool", async () => {
    const tools = await listTools(makeKey("superadmin").token);
    expect(tools.sort()).toEqual(
      [
        ...DOC_USER_TOOLS,
        ...DOC_ADMIN_TOOLS,
        ...EXTRA_ADMIN_TOOLS,
        ...DOC_SUPER_TOOLS
      ].sort()
    );
    expect(tools).toHaveLength(67);
  });

  it("an admin key restricted by scopes only lists the matching tools", async () => {
    const tools = await listTools(
      makeKey("admin", { scopes: ["tickets:read", "contacts:*"] }).token
    );
    expect(tools.sort()).toEqual(
      [
        "get_espaco_whats_context",
        "get_me",
        "list_tickets",
        "get_ticket",
        "list_conversations",
        "list_contacts",
        "get_contact",
        "create_contact",
        "update_contact",
        "delete_contact"
      ].sort()
    );
  });

  it("publishes strict input schemas (unknown arguments such as companyId are refused)", async () => {
    const res = await rpc(makeKey("user").token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    const listTickets = res.body.result.tools.find(
      (tool: { name: string }) => tool.name === "list_tickets"
    );
    expect(listTickets.inputSchema.additionalProperties).toBe(false);
    expect(listTickets._meta).toEqual({ minRole: "user", mode: "both" });
  });
});

describe("tools/call anti-escalation", () => {
  const expectDenied = (res: request.Response, code = "ERR_NO_PERMISSION") => {
    expect(res.status).toBe(200);
    expect(res.body.result.isError).toBe(true);
    expect(res.body.result.content[0].text).toBe(code);
    expect(res.body.result.structuredContent.result.error.code).toBe(code);
  };

  it("user key calling an admin tool is refused and nothing runs", async () => {
    const countSpy = jest.spyOn(Contact, "count");
    const res = await callTool(makeKey("user").token, "delete_contact", {
      contact_id: 5
    });
    expectDenied(res);
    expect(countSpy).not.toHaveBeenCalled();
    expect(ContactController.remove).not.toHaveBeenCalled();
  });

  it("user key calling a superadmin tool is refused", async () => {
    const res = await callTool(makeKey("user").token, "list_companies");
    expectDenied(res);
    expect(ListCompaniesService).not.toHaveBeenCalled();
  });

  it("admin key calling a superadmin tool is refused", async () => {
    const res = await callTool(makeKey("admin").token, "delete_company", {
      company_id: 3,
      confirm_name: "x"
    });
    expectDenied(res);
    const create = await callTool(makeKey("admin").token, "create_company", {
      name: "Acme",
      email: "a@b.co",
      password: "12345678"
    });
    expectDenied(create);
  });

  it("scope-restricted key calling a tool outside its scopes is refused", async () => {
    const res = await callTool(
      makeKey("admin", { scopes: ["tickets:read"] }).token,
      "delete_contact",
      { contact_id: 5 }
    );
    expectDenied(res, "ERR_INSUFFICIENT_SCOPE");
  });

  it("explicit company arguments are rejected (not ignored) outside platform tools", async () => {
    const res = await callTool(makeKey("admin").token, "list_tickets", {
      companyId: 9
    });
    expectDenied(res, "ERR_TARGET_COMPANY_FORBIDDEN");
    const snake = await callTool(makeKey("user").token, "get_me", {
      company_id: 2
    });
    expectDenied(snake, "ERR_TARGET_COMPANY_FORBIDDEN");
  });

  it("a batch carrying a forbidden call is refused as a whole", async () => {
    const { token } = makeKey("user");
    const res = await rpc(token, [
      { jsonrpc: "2.0", id: 1, method: "tools/list" },
      {
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "list_companies", arguments: {} }
      }
    ]);
    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe("ERR_NO_PERMISSION");
    expect(ListCompaniesService).not.toHaveBeenCalled();
  });

  it("audits the denial with key id and effective role, never the token", async () => {
    const { token } = makeKey("user");
    await callTool(token, "list_companies", { search: "x" });
    expect(audit).toHaveBeenCalledWith(
      expect.objectContaining({
        tool: "list_companies",
        status: "denied_403",
        apiKeyId: 100,
        authKind: "api_key",
        effectiveRole: "user",
        userId: 20,
        companyId: 2,
        grantId: null
      })
    );
    const serialized = JSON.stringify(audit.mock.calls);
    expect(serialized).not.toContain(token);
    expect(serialized).not.toContain(hashApiKey(token));
    expect(serialized).not.toContain("ewk_");
  });

  it("runs an allowed tool, audits it and returns no secret", async () => {
    const { token } = makeKey("admin");
    const res = await callTool(token, "get_me");
    expect(res.status).toBe(200);
    expect(res.body.result.isError).toBeFalsy();
    const result = res.body.result.structuredContent.result;
    expect(result.apiKey).toEqual(
      expect.objectContaining({ id: 101, role: "admin" })
    );
    expect(result.effectiveRole).toBe("admin");
    const text = JSON.stringify(res.body);
    expect(text).not.toContain(token);
    expect(text).not.toContain("tokenHash");
    expect(text).not.toContain("passwordHash");
    expect(audit).toHaveBeenCalledWith(
      expect.objectContaining({
        tool: "get_me",
        status: "success",
        apiKeyId: 101,
        effectiveRole: "admin",
        authKind: "api_key"
      })
    );
  });
});

describe("OAuth flow is preserved", () => {
  const oauthContext = {
    grantId: "8a8a8a8a-8a8a-4a8a-8a8a-8a8a8a8a8a8a",
    userId: 21,
    companyId: 2,
    clientId: "ticketz_chatgpt",
    scopes: [
      "conversations:read",
      "reports:read",
      "quick_messages:read",
      "quick_messages:write",
      "schedules:write"
    ],
    expiresAt: 0
  };

  it("answers 401 with the resource metadata challenge without credentials", async () => {
    const res = await request(app)
      .post("/mcp")
      .send({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    expect(res.status).toBe(401);
    expect(res.headers["www-authenticate"]).toContain("resource_metadata=");
  });

  it("validates a non-ewk bearer as an OAuth JWT and lists the original 14 tools", async () => {
    validateOAuth.mockResolvedValue(oauthContext);
    const tools = await listTools("eyJhbGciOiJSUzI1NiJ9.payload.signature");
    expect(validateOAuth).toHaveBeenCalledWith(
      "eyJhbGciOiJSUzI1NiJ9.payload.signature"
    );
    expect(ApiKey.findOne).not.toHaveBeenCalled();
    expect(tools.sort()).toEqual(Object.keys(LEGACY_TOOLS).sort());
    DOC_SUPER_TOOLS.forEach(name => expect(tools).not.toContain(name));
  });

  it("keeps the OAuth insufficient_scope answer", async () => {
    validateOAuth.mockResolvedValue({
      ...oauthContext,
      scopes: ["conversations:read"]
    });
    const res = await callTool("oauth.jwt.token", "create_quick_message", {
      shortcode: "abc",
      message: "hello there"
    });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: "insufficient_scope" });
    expect(res.headers["www-authenticate"]).toContain(
      'scope="quick_messages:write"'
    );
  });

  it("keeps the OAuth invalid_token answer", async () => {
    validateOAuth.mockRejectedValue(new AppError("invalid_token", 401));
    const res = await rpc("not.a.valid.jwt", {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "invalid_token" });
  });

  it("audits OAuth calls as oauth/admin", async () => {
    validateOAuth.mockResolvedValue(oauthContext);
    jest.spyOn(Company, "findByPk").mockResolvedValue(null as any);
    await callTool("oauth.jwt.token", "get_espaco_whats_context");
    expect(audit).toHaveBeenCalledWith(
      expect.objectContaining({
        grantId: oauthContext.grantId,
        authKind: "oauth",
        effectiveRole: "admin"
      })
    );
  });
});

describe("Streamable HTTP transport hygiene", () => {
  it("answers GET /mcp with 405 and Allow: POST", async () => {
    const res = await request(app).get("/mcp");
    expect(res.status).toBe(405);
    expect(res.headers.allow).toBe("POST");
    expect(res.body.error.message).toBe("Method not allowed.");
  });

  it("answers DELETE /mcp with 405", async () => {
    const res = await request(app).delete("/mcp");
    expect(res.status).toBe(405);
  });

  it("rejects an unknown Host header (DNS rebinding)", async () => {
    const res = await rpc(makeKey("user").token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    }).set("Host", "attacker.example");
    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe("Invalid Host header");
  });

  it("rejects a browser Origin that is not allowed", async () => {
    const res = await rpc(makeKey("user").token, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list"
    }).set("Origin", "https://attacker.example");
    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe("Invalid Origin header");
  });

  it("accepts requests without Origin (Claude Code / Desktop)", async () => {
    const tools = await listTools(makeKey("user").token);
    expect(tools.length).toBeGreaterThan(0);
  });
});
