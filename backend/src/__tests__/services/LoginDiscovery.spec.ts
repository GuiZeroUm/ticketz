/* eslint-disable @typescript-eslint/no-explicit-any */
const memoryStore = new Map<string, { value: string; expiresAt: number }>();

jest.mock("../../libs/cache", () => {
  const now = () => Date.now();
  const read = (key: string) => {
    const entry = memoryStore.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= now()) {
      memoryStore.delete(key);
      return null;
    }
    return entry.value;
  };
  return {
    cacheLayer: {
      set: jest.fn(
        async (key: string, value: string, _mode: string, ttl: number) => {
          memoryStore.set(key, { value, expiresAt: now() + ttl * 1000 });
          return "OK";
        }
      ),
      getDel: jest.fn(async (key: string) => {
        const value = read(key);
        memoryStore.delete(key);
        return value;
      })
    }
  };
});
jest.mock("../../models/User", () => ({
  __esModule: true,
  default: { findAll: jest.fn(), findByPk: jest.fn() }
}));
jest.mock("../../models/Company", () => ({
  __esModule: true,
  default: class MockCompany {}
}));
jest.mock("../../models/Setting", () => ({
  __esModule: true,
  default: class MockSetting {}
}));
const emit = jest.fn();
jest.mock("../../libs/socket", () => ({
  getIO: () => ({ to: () => ({ emit }) })
}));
jest.mock("../../helpers/CreateTokens", () => ({
  createAccessToken: jest.fn(
    (user: any) => `access-${user.id}-${user.companyId}`
  ),
  createRefreshToken: jest.fn(
    (user: any) => `refresh-${user.id}-${user.companyId}`
  )
}));
jest.mock("../../helpers/SerializeUser", () => ({
  SerializeUser: jest.fn(async (user: any) => ({
    id: user.id,
    email: user.email,
    companyId: user.companyId
  }))
}));
jest.mock("bcryptjs", () => {
  const actual = jest.requireActual("bcryptjs");
  return { ...actual, compare: jest.fn(actual.compare) };
});

import "express-async-errors";
import express from "express";
import cookieParser from "cookie-parser";
import request from "supertest";
import { compare } from "bcryptjs";
import User from "../../models/User";
import AppError from "../../errors/AppError";
import { buildLoginDiscoveryRoutes } from "../../routes/loginDiscoveryRoutes";
import {
  DUMMY_BCRYPT_HASH,
  companyAppUrl
} from "../../services/UserServices/LoginDiscoveryService";

const findAll = User.findAll as jest.Mock;
const findByPk = User.findByPk as jest.Mock;
const bcryptCompare = compare as unknown as jest.Mock;

const PASSWORD = "correct-password";
const EMAIL = "pessoa@example.com";

const makeApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/auth/login", buildLoginDiscoveryRoutes());
  app.use(
    (
      err: AppError,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => res.status(err.statusCode || 500).json({ error: err.message })
  );
  return app;
};

const company = (id: number, slug: string | null, extra: any = {}) => ({
  id,
  name: `Empresa ${id}`,
  slug,
  status: true,
  platformStatus: "ativo",
  ...extra
});

const account = (
  id: number,
  companyData: any,
  passwordOk: boolean,
  extra: any = {}
) => ({
  id,
  email: EMAIL,
  companyId: companyData.id,
  tokenVersion: 0,
  passwordHash: "$2a$08$fixture",
  company: companyData,
  checkPassword: jest.fn(async (password: string) =>
    passwordOk ? password === PASSWORD : false
  ),
  ...extra
});

const ENV_KEYS = [
  "LOGIN_DISCOVERY_ENABLED",
  "LOGIN_DISCOVERY_IP_LIMIT",
  "LOGIN_DISCOVERY_EMAIL_LIMIT",
  "LOGIN_DISCOVERY_SELECT_LIMIT",
  "LOGIN_DISCOVERY_SELECT_TOKEN_LIMIT",
  "FRONTEND_URL",
  "MASTER_COMPANY_ID",
  "BACKEND_URL",
  "PLATFORM_TENANT_URL_TEMPLATE",
  "TENANT_RUNTIME_COMPANY_ID",
  "TENANT_RUNTIME_EXCLUDED_COMPANY_IDS"
];
const savedEnv: Record<string, string | undefined> = {};
ENV_KEYS.forEach(key => {
  savedEnv[key] = process.env[key];
});

let app: express.Express;

beforeEach(() => {
  jest.clearAllMocks();
  memoryStore.clear();
  ENV_KEYS.forEach(key => delete process.env[key]);
  process.env.LOGIN_DISCOVERY_ENABLED = "true";
  process.env.FRONTEND_URL = "https://app.example.test/";
  process.env.BACKEND_URL = "https://api.example.test";
  process.env.MASTER_COMPANY_ID = "1";
  findAll.mockResolvedValue([]);
  findByPk.mockResolvedValue(null);
  app = makeApp();
});

afterAll(() => {
  ENV_KEYS.forEach(key => {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  });
});

const discover = (body: any, ip = "10.0.0.1") =>
  request(app)
    .post("/auth/login/discover")
    .set("X-Forwarded-For", ip)
    .send(body);

const select = (body: any) =>
  request(app).post("/auth/login/select").send(body);

const jrtCookie = (res: request.Response): string =>
  ([] as string[])
    .concat(res.headers["set-cookie"] || [])
    .find(cookie => cookie.startsWith("jrt=")) || "";

describe("feature flag LOGIN_DISCOVERY_ENABLED", () => {
  it.each([undefined, "false", "0", "yes"])(
    "responde 404 em /discover e /select quando a flag e' %s",
    async value => {
      if (value === undefined) delete process.env.LOGIN_DISCOVERY_ENABLED;
      else process.env.LOGIN_DISCOVERY_ENABLED = value;

      const d = await discover({ email: EMAIL, password: PASSWORD });
      const s = await select({ selectionToken: "a".repeat(64), companyId: 1 });

      expect(d.status).toBe(404);
      expect(s.status).toBe(404);
      expect(findAll).not.toHaveBeenCalled();
    }
  );

  it("aceita '1' como habilitada e avalia em runtime", async () => {
    process.env.LOGIN_DISCOVERY_ENABLED = "1";
    expect((await discover({ email: EMAIL, password: "x" })).status).toBe(401);
    process.env.LOGIN_DISCOVERY_ENABLED = "false";
    expect((await discover({ email: EMAIL, password: "x" })).status).toBe(404);
  });
});

describe("POST /auth/login/discover", () => {
  it("valida tipos e presenca dos campos", async () => {
    expect((await discover({ email: EMAIL })).status).toBe(400);
    expect((await discover({ email: 1, password: "x" })).status).toBe(400);
    expect((await discover({ email: "  ", password: "x" })).status).toBe(400);
    expect(findAll).not.toHaveBeenCalled();
  });

  it("normaliza o e-mail e busca com LOWER(email)", async () => {
    await discover({ email: "  Pessoa@Example.COM ", password: "x" });
    const where = findAll.mock.calls[0][0].where;
    expect(where.logic).toBe(EMAIL);
    expect(where.attribute.fn).toBe("LOWER");
    expect(findAll.mock.calls[0][0].include).toEqual(
      expect.arrayContaining(["queues"])
    );
  });

  it("0 contas: 401 generico e executa bcrypt dummy", async () => {
    const res = await discover({ email: EMAIL, password: PASSWORD });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "ERR_INVALID_CREDENTIALS" });
    expect(bcryptCompare).toHaveBeenCalledTimes(1);
    expect(bcryptCompare).toHaveBeenCalledWith(PASSWORD, DUMMY_BCRYPT_HASH);
    expect(jrtCookie(res)).toBe("");
  });

  it("contas sem hash de senha tambem disparam o bcrypt dummy", async () => {
    findAll.mockResolvedValue([
      account(5, company(2, "alfa"), true, { passwordHash: null })
    ]);
    const res = await discover({ email: EMAIL, password: PASSWORD });
    expect(res.status).toBe(401);
    expect(bcryptCompare).toHaveBeenCalledWith(PASSWORD, DUMMY_BCRYPT_HASH);
  });

  it("1 valida: autentica direto com token, user, company.appUrl e cookie jrt", async () => {
    findAll.mockResolvedValue([account(7, company(2, "alfa"), true)]);

    const res = await discover({ email: EMAIL, password: PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: "authenticated",
      token: "access-7-2",
      user: { id: 7, email: EMAIL, companyId: 2 },
      company: {
        id: 2,
        name: "Empresa 2",
        slug: "alfa",
        appUrl: "https://alfa.app.example.test"
      }
    });
    expect(res.body.refreshToken).toBeUndefined();
    const cookie = jrtCookie(res);
    expect(cookie).toContain("jrt=refresh-7-2");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(bcryptCompare).not.toHaveBeenCalled();
    expect(emit).toHaveBeenCalledWith("company-2-auth", expect.any(Object));
  });

  it("senha errada: 401 identico ao de e-mail inexistente", async () => {
    findAll.mockResolvedValue([account(7, company(2, "alfa"), false)]);
    const res = await discover({ email: EMAIL, password: PASSWORD });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "ERR_INVALID_CREDENTIALS" });
  });

  it.each([
    ["suspensa", { platformStatus: "suspenso" }],
    ["cancelada", { platformStatus: "cancelado" }],
    ["inativa", { status: false }]
  ])(
    "empresa %s unica: 401 generico, mas bcrypt executado",
    async (_label, extra) => {
      const user = account(7, company(2, "alfa", extra), true);
      findAll.mockResolvedValue([user]);
      const res = await discover({ email: EMAIL, password: PASSWORD });
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: "ERR_INVALID_CREDENTIALS" });
      expect(user.checkPassword).toHaveBeenCalledWith(PASSWORD);
    }
  );

  it("1 ativa + 1 suspensa: autentica direto na ativa", async () => {
    findAll.mockResolvedValue([
      account(7, company(2, "alfa", { platformStatus: "suspenso" }), true),
      account(8, company(3, "beta"), true)
    ]);
    const res = await discover({ email: EMAIL, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("authenticated");
    expect(res.body.company.id).toBe(3);
    expect(jrtCookie(res)).toContain("jrt=refresh-8-3");
  });

  it("empresa fora do runtime dedicado nao e' opcao valida", async () => {
    process.env.TENANT_RUNTIME_EXCLUDED_COMPANY_IDS = "2";
    findAll.mockResolvedValue([account(7, company(2, "alfa"), true)]);
    expect((await discover({ email: EMAIL, password: PASSWORD })).status).toBe(
      401
    );
  });

  it("sem curto-circuito: checkPassword roda em TODAS as contas", async () => {
    const users = [
      account(7, company(1, null), true),
      account(8, company(2, "alfa", { platformStatus: "suspenso" }), true),
      account(9, company(3, "beta"), false),
      account(10, company(4, "gama", { status: false }), false)
    ];
    findAll.mockResolvedValue(users);

    const res = await discover({ email: EMAIL, password: PASSWORD });

    expect(res.status).toBe(200);
    users.forEach(user => {
      expect(user.checkPassword).toHaveBeenCalledTimes(1);
      expect(user.checkPassword).toHaveBeenCalledWith(PASSWORD);
    });
    expect(bcryptCompare).not.toHaveBeenCalled();
  });
});

describe("selecao multi-empresa", () => {
  const twoCompanies = () => [
    account(7, company(1, "master"), true),
    account(8, company(3, "beta"), true)
  ];

  const startSelection = async () => {
    findAll.mockResolvedValue(twoCompanies());
    const res = await discover({ email: EMAIL, password: PASSWORD });
    expect(res.status).toBe(200);
    return res;
  };

  it("N>=2: selection_required com token hex, TTL 120 e appUrl master vs slug", async () => {
    const res = await startSelection();

    expect(res.body).toEqual({
      status: "selection_required",
      selectionToken: expect.stringMatching(/^[0-9a-f]{64}$/),
      expiresIn: 120,
      companies: [
        {
          id: 1,
          name: "Empresa 1",
          slug: "master",
          appUrl: "https://app.example.test"
        },
        {
          id: 3,
          name: "Empresa 3",
          slug: "beta",
          appUrl: "https://beta.app.example.test"
        }
      ]
    });
    expect(jrtCookie(res)).toBe("");
    expect(res.body.token).toBeUndefined();

    const [[key, value, mode, ttl]] = (
      jest.requireMock("../../libs/cache").cacheLayer.set as jest.Mock
    ).mock.calls;
    expect(key).toMatch(/^login:discover:sel:[0-9a-f]{64}$/);
    expect(key).not.toContain(res.body.selectionToken);
    expect(mode).toBe("EX");
    expect(ttl).toBe(120);
    expect(JSON.parse(value)).toEqual([
      { companyId: 1, userId: 7, tokenVersion: 0 },
      { companyId: 3, userId: 8, tokenVersion: 0 }
    ]);
  });

  it("select valido autentica na empresa escolhida com cookie jrt", async () => {
    const { body } = await startSelection();
    findByPk.mockResolvedValue(account(8, company(3, "beta"), true));

    const res = await select({
      selectionToken: body.selectionToken,
      companyId: 3
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: "authenticated",
      token: "access-8-3",
      user: { id: 8, email: EMAIL, companyId: 3 },
      company: {
        id: 3,
        name: "Empresa 3",
        slug: "beta",
        appUrl: "https://beta.app.example.test"
      }
    });
    expect(findByPk).toHaveBeenCalledWith(8, expect.any(Object));
    expect(jrtCookie(res)).toContain("jrt=refresh-8-3");
  });

  it("token reutilizado: 2a tentativa retorna 401 (uso unico)", async () => {
    const { body } = await startSelection();
    findByPk.mockResolvedValue(account(8, company(3, "beta"), true));

    const first = await select({
      selectionToken: body.selectionToken,
      companyId: 3
    });
    const second = await select({
      selectionToken: body.selectionToken,
      companyId: 3
    });

    expect(first.status).toBe(200);
    expect(second.status).toBe(401);
    expect(second.body).toEqual({ error: "ERR_INVALID_SELECTION_TOKEN" });
    expect(jrtCookie(second)).toBe("");
  });

  it("tentativas concorrentes: apenas uma consome o token", async () => {
    const { body } = await startSelection();
    findByPk.mockResolvedValue(account(8, company(3, "beta"), true));
    const results = await Promise.all(
      [0, 1, 2].map(() =>
        select({ selectionToken: body.selectionToken, companyId: 3 })
      )
    );
    expect(results.map(r => r.status).sort()).toEqual([200, 401, 401]);
  });

  it("token expirado retorna 401", async () => {
    const { body } = await startSelection();
    memoryStore.forEach(entry => {
      entry.expiresAt = Date.now() - 1;
    });
    const res = await select({
      selectionToken: body.selectionToken,
      companyId: 3
    });
    expect(res.status).toBe(401);
    expect(findByPk).not.toHaveBeenCalled();
  });

  it("token inexistente retorna 401", async () => {
    const res = await select({ selectionToken: "f".repeat(64), companyId: 3 });
    expect(res.status).toBe(401);
  });

  it("companyId forjado fora da lista: 401 e o token e' consumido", async () => {
    const { body } = await startSelection();
    findByPk.mockResolvedValue(account(8, company(3, "beta"), true));

    const forged = await select({
      selectionToken: body.selectionToken,
      companyId: 99
    });
    const retry = await select({
      selectionToken: body.selectionToken,
      companyId: 3
    });

    expect(forged.status).toBe(401);
    expect(retry.status).toBe(401);
    expect(findByPk).not.toHaveBeenCalled();
  });

  it("revalida no banco: empresa suspensa apos a descoberta retorna 401", async () => {
    const { body } = await startSelection();
    findByPk.mockResolvedValue(
      account(8, company(3, "beta", { platformStatus: "suspenso" }), true)
    );
    const res = await select({
      selectionToken: body.selectionToken,
      companyId: 3
    });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "ERR_INVALID_CREDENTIALS" });
  });

  it("revalida no banco: senha trocada (tokenVersion) retorna 401", async () => {
    const { body } = await startSelection();
    findByPk.mockResolvedValue(
      account(8, company(3, "beta"), true, { tokenVersion: 1 })
    );
    const res = await select({
      selectionToken: body.selectionToken,
      companyId: 3
    });
    expect(res.status).toBe(401);
  });

  it("valida formato do token e do companyId", async () => {
    const token = "a".repeat(64);
    expect((await select({ selectionToken: "abc", companyId: 1 })).status).toBe(
      400
    );
    expect(
      (await select({ selectionToken: "A".repeat(64), companyId: 1 })).status
    ).toBe(400);
    expect((await select({ selectionToken: token, companyId: 0 })).status).toBe(
      400
    );
    expect(
      (await select({ selectionToken: token, companyId: 1.5 })).status
    ).toBe(400);
    expect(
      (await select({ selectionToken: token, companyId: "x" })).status
    ).toBe(400);
  });
});

describe("rate limit", () => {
  it("limita /discover por IP (429)", async () => {
    process.env.LOGIN_DISCOVERY_IP_LIMIT = "3";
    app = makeApp();
    app.set("trust proxy", 1);
    const statuses: number[] = [];
    for (let i = 0; i < 4; i += 1) {
      // e-mails diferentes isolam o limite por IP

      const res = await discover({ email: `u${i}@example.com`, password: "x" });
      statuses.push(res.status);
    }
    expect(statuses).toEqual([401, 401, 401, 429]);
    expect(
      (
        await discover(
          { email: "outro@example.com", password: "x" },
          "10.0.0.2"
        )
      ).status
    ).toBe(401);
  });

  it("limita /discover por hash do e-mail normalizado, mesmo variando IP (429)", async () => {
    process.env.LOGIN_DISCOVERY_EMAIL_LIMIT = "2";
    app = makeApp();
    app.set("trust proxy", 1);
    const r1 = await discover({ email: EMAIL, password: "x" }, "10.0.1.1");
    const r2 = await discover(
      { email: " PESSOA@example.com", password: "x" },
      "10.0.1.2"
    );
    const r3 = await discover({ email: EMAIL, password: "x" }, "10.0.1.3");
    expect([r1.status, r2.status, r3.status]).toEqual([401, 401, 429]);
    expect(r3.body).toEqual({ error: "ERR_TOO_MANY_REQUESTS" });
    expect(findAll).toHaveBeenCalledTimes(2);
  });

  it("limita /select por IP (429)", async () => {
    process.env.LOGIN_DISCOVERY_SELECT_LIMIT = "2";
    app = makeApp();
    const statuses: number[] = [];
    for (let i = 0; i < 3; i += 1) {
      const res = await select({
        selectionToken: String(i).repeat(64),
        companyId: 1
      });
      statuses.push(res.status);
    }
    expect(statuses).toEqual([401, 401, 429]);
  });

  it("limita /select por token (429)", async () => {
    process.env.LOGIN_DISCOVERY_SELECT_TOKEN_LIMIT = "2";
    app = makeApp();
    const token = "b".repeat(64);
    const statuses: number[] = [];
    for (let i = 0; i < 3; i += 1) {
      const res = await select({ selectionToken: token, companyId: 1 });
      statuses.push(res.status);
    }
    expect(statuses).toEqual([401, 401, 429]);
  });
});

describe("companyAppUrl", () => {
  it("master ou sem slug usam a URL base sem barra final", () => {
    expect(companyAppUrl({ id: 1, slug: "master" } as any)).toBe(
      "https://app.example.test"
    );
    expect(companyAppUrl({ id: 5, slug: null } as any)).toBe(
      "https://app.example.test"
    );
  });

  it("respeita MASTER_COMPANY_ID e preserva protocolo/porta", () => {
    process.env.MASTER_COMPANY_ID = "9";
    process.env.FRONTEND_URL = "http://example.test:8443";
    expect(companyAppUrl({ id: 9, slug: "raiz" } as any)).toBe(
      "http://example.test:8443"
    );
    expect(companyAppUrl({ id: 1, slug: "alfa" } as any)).toBe(
      "http://alfa.example.test:8443"
    );
  });

  it("segue PLATFORM_TENANT_URL_TEMPLATE e localhost como a API de plataforma", () => {
    process.env.FRONTEND_URL = "http://localhost:3000";
    expect(companyAppUrl({ id: 2, slug: "alfa" } as any)).toBe(
      "http://localhost:3000"
    );
    process.env.PLATFORM_TENANT_URL_TEMPLATE = "https://{slug}.tenant.test";
    expect(companyAppUrl({ id: 2, slug: "alfa" } as any)).toBe(
      "https://alfa.tenant.test"
    );
  });
});
