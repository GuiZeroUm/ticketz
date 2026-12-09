/* eslint-disable @typescript-eslint/no-explicit-any */
import express from "express";
import "express-async-errors";
import request from "supertest";
import AppError from "../../errors/AppError";
import routes, { openapiRoutes } from "../../routes/externalApiV1Routes";
import ValidateApiKeyService from "../../services/ApiKeyServices/ValidateApiKeyService";
import {
  apiCompanyLimiter,
  apiKeyLimiter,
  unofficialScheduleLimiter,
  unofficialSendLimiter
} from "../../services/ApiKeyServices/rateLimiter";
import Ticket from "../../models/Ticket";
import Message from "../../models/Message";
import Whatsapp from "../../models/Whatsapp";
import Contact from "../../models/Contact";
import Queue from "../../models/Queue";
import QueueOption from "../../models/QueueOption";
import User from "../../models/User";
import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import Schedule from "../../models/Schedule";
import Setting from "../../models/Setting";
import Company from "../../models/Company";
import Plan from "../../models/Plan";
import QuickMessage from "../../models/QuickMessage";
import * as MessageController from "../../controllers/MessageController";
import * as ChatController from "../../controllers/ChatController";
import ListTicketsService from "../../services/TicketServices/ListTicketsService";
import ShowTicketService from "../../services/TicketServices/ShowTicketService";
import CreateTicketService from "../../services/TicketServices/CreateTicketService";
import UpdateTicketService from "../../services/TicketServices/UpdateTicketService";
import DeleteTicketService from "../../services/TicketServices/DeleteTicketService";
import GetTicketServiceWindowService from "../../services/TicketServices/TicketServiceWindowService";
import { getUserGroupScope } from "../../services/WhatsappGroupServices/GroupAccessService";
import ListMessagesService from "../../services/MessageServices/ListMessagesService";
import SendTicketTemplateService from "../../services/MetaWhatsAppServices/SendTicketTemplateService";
import { postMetaInteractiveMenu } from "../../services/MetaWhatsAppServices/SendMetaInteractiveMessageService";
import PersistMetaOutboundMessageService from "../../services/MetaWhatsAppServices/PersistMetaOutboundMessageService";
import CreateChatService from "../../services/ChatService/CreateService";
import FindMessages from "../../services/ChatService/FindMessages";
import ListContactsService from "../../services/ContactServices/ListContactsService";
import { assertScheduleProvider } from "../../services/ScheduleServices/assertScheduleProvider";
import CreateQueueService from "../../services/QueueService/CreateQueueService";
import ListQueuesService from "../../services/QueueService/ListQueuesService";
import DeleteOptionService from "../../services/QueueOptionService/DeleteService";
import CreateOptionService from "../../services/QueueOptionService/CreateService";
import publicarFluxo from "../../services/QueueFlowService/publicarFluxo";
import carregarFluxo from "../../services/QueueFlowService/carregarFluxo";
import CreateTagService from "../../services/TagServices/CreateService";
import ListTagService from "../../services/TagServices/ListService";
import ListWhatsAppsService from "../../services/WhatsappService/ListWhatsAppsService";
import ShowWhatsAppService from "../../services/WhatsappService/ShowWhatsAppService";
import UpdateWhatsAppService from "../../services/WhatsappService/UpdateWhatsAppService";
import CreateUserService from "../../services/UserServices/CreateUserService";
import UpdateUserService from "../../services/UserServices/UpdateUserService";
import DeleteUserService from "../../services/UserServices/DeleteUserService";
import UpdateSettingService from "../../services/SettingServices/UpdateSettingService";
import CreateCompanyService from "../../services/CompanyService/CreateCompanyService";
import DeleteCompanyService from "../../services/CompanyService/DeleteCompanyService";
import ListCompaniesService from "../../services/CompanyService/ListCompaniesService";
import ShowCompanyService from "../../services/CompanyService/ShowCompanyService";
import UpdateCompanyService from "../../services/CompanyService/UpdateCompanyService";
import DeletePlanService from "../../services/PlanService/DeletePlanService";
import ShowPlanService from "../../services/PlanService/ShowPlanService";
import UpdatePlanService from "../../services/PlanService/UpdatePlanService";

function mockModel(extra: Record<string, unknown> = {}) {
  return {
    __esModule: true,
    default: {
      findOne: jest.fn(),
      findAll: jest.fn(),
      findByPk: jest.fn(),
      count: jest.fn(),
      findAndCountAll: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
      ...extra
    }
  };
}
function mockDefault() {
  return { __esModule: true, default: jest.fn() };
}

jest.mock("../../services/ApiKeyServices/ValidateApiKeyService", () =>
  mockDefault()
);
jest.mock("../../middleware/isAuth", () => ({
  __esModule: true,
  ensureCompanyActive: jest.fn(),
  default: jest.fn()
}));
jest.mock("../../middleware/isCompliant", () => ({
  __esModule: true,
  default: (_req: any, _res: any, next: any) => next()
}));
jest.mock("../../libs/socket", () => {
  const chain: any = { emit: jest.fn() };
  chain.to = jest.fn(() => chain);
  return { getIO: () => chain };
});
jest.mock("../../models/ApiKey", () => mockModel());
jest.mock("../../models/Ticket", () => mockModel());
jest.mock("../../models/Message", () => mockModel());
jest.mock("../../models/Whatsapp", () => mockModel());
jest.mock("../../models/Contact", () => mockModel());
jest.mock("../../models/Queue", () => mockModel());
jest.mock("../../models/QueueOption", () =>
  mockModel({ withTopParentQueue: (options: unknown) => options })
);
jest.mock("../../models/User", () => mockModel());
jest.mock("../../models/Chat", () => mockModel());
jest.mock("../../models/ChatUser", () => mockModel());
jest.mock("../../models/Schedule", () => mockModel());
jest.mock("../../models/Setting", () => mockModel());
jest.mock("../../models/Company", () => mockModel());
jest.mock("../../models/Plan", () => mockModel());
jest.mock("../../models/QuickMessage", () => mockModel());
jest.mock("../../controllers/MessageController", () => {
  const send = (_req: any, res: any) => res.send();
  return {
    store: jest.fn(send),
    edit: jest.fn(send),
    remove: jest.fn(send),
    forward: jest.fn(send)
  };
});
jest.mock("../../controllers/ChatController", () => ({
  saveMessage: jest.fn((_req: any, res: any) => res.json({ id: 1 }))
}));
jest.mock("../../controllers/ContactController", () => {
  const ok = (req: any, res: any) =>
    res.status(200).json({ params: req.params, body: req.body });
  return {
    store: jest.fn(ok),
    show: jest.fn(ok),
    update: jest.fn(ok),
    remove: jest.fn(ok)
  };
});
jest.mock("../../controllers/ScheduleController", () => {
  const ok = (req: any, res: any) =>
    res.json({ params: req.params, query: req.query });
  return {
    index: jest.fn(ok),
    store: jest.fn((_req: any, res: any) => res.status(201).json({ id: 1 })),
    show: jest.fn(ok),
    update: jest.fn(ok),
    remove: jest.fn((_req: any, res: any) => res.status(204).send())
  };
});
jest.mock("../../services/TicketServices/ListTicketsService", () =>
  mockDefault()
);
jest.mock("../../services/TicketServices/ShowTicketService", () =>
  mockDefault()
);
jest.mock("../../services/TicketServices/CreateTicketService", () =>
  mockDefault()
);
jest.mock("../../services/TicketServices/UpdateTicketService", () =>
  mockDefault()
);
jest.mock("../../services/TicketServices/DeleteTicketService", () =>
  mockDefault()
);
jest.mock("../../services/TicketServices/TicketServiceWindowService", () =>
  mockDefault()
);
jest.mock("../../services/TicketServices/TicketHistoryAccess", () => ({
  ...jest.requireActual("../../services/TicketServices/TicketHistoryAccess"),
  getHistoryAccessMode: jest.fn(async () => "queue")
}));
jest.mock("../../services/WhatsappGroupServices/GroupAccessService", () => ({
  getUserGroupScope: jest.fn(),
  hasGroupAccess: jest.fn(async () => false)
}));
jest.mock("../../services/MessageServices/ListMessagesService", () =>
  mockDefault()
);
jest.mock("../../services/MetaWhatsAppServices/SendTicketTemplateService", () =>
  mockDefault()
);
jest.mock(
  "../../services/MetaWhatsAppServices/SendMetaInteractiveMessageService",
  () => ({ postMetaInteractiveMenu: jest.fn(async () => "wamid.1") })
);
jest.mock(
  "../../services/MetaWhatsAppServices/PersistMetaOutboundMessageService",
  () => mockDefault()
);
jest.mock("../../services/ChatService/CreateService", () => mockDefault());
jest.mock("../../services/ChatService/FindMessages", () => mockDefault());
jest.mock("../../services/ChatService/ListService", () => mockDefault());
jest.mock("../../services/ContactServices/ListContactsService", () =>
  mockDefault()
);
jest.mock("../../services/ScheduleServices/assertScheduleProvider", () => ({
  assertScheduleProvider: jest.fn()
}));
jest.mock("../../services/QueueService/CreateQueueService", () =>
  mockDefault()
);
jest.mock("../../services/QueueService/DeleteQueueService", () =>
  mockDefault()
);
jest.mock("../../services/QueueService/ListQueuesService", () => mockDefault());
jest.mock("../../services/QueueService/ShowQueueService", () => mockDefault());
jest.mock("../../services/QueueService/UpdateQueueService", () =>
  mockDefault()
);
jest.mock("../../services/QueueOptionService/CreateService", () =>
  mockDefault()
);
jest.mock("../../services/QueueOptionService/DeleteService", () =>
  mockDefault()
);
jest.mock("../../services/QueueOptionService/ListService", () => mockDefault());
jest.mock("../../services/QueueOptionService/UpdateService", () =>
  mockDefault()
);
jest.mock("../../services/QueueFlowService/carregarFluxo", () => mockDefault());
jest.mock("../../services/QueueFlowService/publicarFluxo", () => mockDefault());
jest.mock("../../services/TagServices/CreateService", () => mockDefault());
jest.mock("../../services/TagServices/DeleteService", () => mockDefault());
jest.mock("../../services/TagServices/ListService", () => mockDefault());
jest.mock("../../services/TagServices/ShowService", () => mockDefault());
jest.mock("../../services/TagServices/UpdateService", () => mockDefault());
jest.mock("../../services/QuickMessageService/CreateService", () =>
  mockDefault()
);
jest.mock("../../services/QuickMessageService/DeleteService", () =>
  mockDefault()
);
jest.mock("../../services/QuickMessageService/ListService", () =>
  mockDefault()
);
jest.mock("../../services/QuickMessageService/UpdateService", () =>
  mockDefault()
);
jest.mock("../../services/WhatsappService/ListWhatsAppsService", () =>
  mockDefault()
);
jest.mock("../../services/WhatsappService/ShowWhatsAppService", () =>
  mockDefault()
);
jest.mock("../../services/WhatsappService/UpdateWhatsAppService", () =>
  mockDefault()
);
jest.mock("../../services/WhatsappService/SocketSendWhatsappUpdate", () => ({
  sendWhatsappUpdate: jest.fn()
}));
jest.mock("../../services/UserServices/CreateUserService", () => mockDefault());
jest.mock("../../services/UserServices/UpdateUserService", () => mockDefault());
jest.mock("../../services/UserServices/DeleteUserService", () => mockDefault());
jest.mock("../../services/SettingServices/UpdateSettingService", () =>
  mockDefault()
);
jest.mock("../../services/CompanyService/CreateCompanyService", () =>
  mockDefault()
);
jest.mock("../../services/CompanyService/DeleteCompanyService", () =>
  mockDefault()
);
jest.mock("../../services/CompanyService/ListCompaniesService", () =>
  mockDefault()
);
jest.mock("../../services/CompanyService/ShowCompanyService", () =>
  mockDefault()
);
jest.mock("../../services/CompanyService/UpdateCompanyService", () =>
  mockDefault()
);
jest.mock("../../services/PlanService/CreatePlanService", () => mockDefault());
jest.mock("../../services/PlanService/DeletePlanService", () => mockDefault());
jest.mock("../../services/PlanService/ListPlansService", () => mockDefault());
jest.mock("../../services/PlanService/ShowPlanService", () => mockDefault());
jest.mock("../../services/PlanService/UpdatePlanService", () => mockDefault());
jest.mock("../../helpers/billingConsole", () => ({
  hasCentralizedBillingFields: jest.fn(() => false),
  isBillingConsoleCompany: jest.fn(() => false)
}));

const token = (c: string) => `ewk_${c.repeat(43)}`;
const TOK = {
  user: token("u"),
  admin: token("a"),
  super: token("s"),
  other: token("o"),
  restricted: token("r"),
  revoked: token("x")
};

const ctx = (
  id: number,
  userId: number,
  companyId: number,
  role: string,
  allowedWhatsappIds: number[] | null = null
) => ({
  apiKey: {
    id,
    name: `key-${id}`,
    role,
    companyId,
    userId,
    scopes: null,
    allowedWhatsappIds,
    tokenHash: "secret-hash"
  },
  user: { id: userId },
  effectiveRole: role
});

const CONTEXTS: Record<string, any> = {
  [TOK.user]: ctx(1, 100, 10, "user"),
  [TOK.admin]: ctx(2, 101, 10, "admin"),
  [TOK.super]: ctx(3, 5, 1, "superadmin"),
  [TOK.other]: ctx(4, 200, 20, "admin"),
  [TOK.restricted]: ctx(5, 102, 10, "admin", [7])
};

const TICKETS: Record<number, any> = {
  1: {
    id: 1,
    companyId: 10,
    userId: 100,
    queueId: 1,
    status: "open",
    isGroup: false,
    whatsappId: 7,
    contactId: 50,
    channel: "whatsapp"
  },
  2: {
    id: 2,
    companyId: 10,
    userId: 101,
    queueId: 2,
    status: "open",
    isGroup: false,
    whatsappId: 8,
    contactId: 51,
    channel: "whatsapp"
  },
  3: {
    id: 3,
    companyId: 20,
    userId: 200,
    queueId: 9,
    status: "open",
    isGroup: false,
    whatsappId: 9,
    contactId: 52,
    channel: "whatsapp"
  }
};

const fullTicket = (id: number) => ({
  ...TICKETS[id],
  contact: { number: "5511999999999", groupMode: null },
  user: { id: TICKETS[id].userId, name: "x", socketSessions: [{ id: "s" }] },
  toJSON() {
    const rest = { ...(this as any) };
    delete rest.toJSON;
    return JSON.parse(JSON.stringify(rest));
  }
});

let connection: any;

const app = express();
app.use(express.json());
app.use(openapiRoutes);
app.use("/api/v1", routes);
app.use((err: any, _req: any, res: any, _next: any) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  return res.status(500).json({ error: String(err?.message || err) });
});

const as = (who: keyof typeof TOK) => ({
  get: (url: string) =>
    request(app).get(url).set("Authorization", `Bearer ${TOK[who]}`),
  post: (url: string) =>
    request(app).post(url).set("Authorization", `Bearer ${TOK[who]}`),
  put: (url: string) =>
    request(app).put(url).set("Authorization", `Bearer ${TOK[who]}`),
  patch: (url: string) =>
    request(app).patch(url).set("Authorization", `Bearer ${TOK[who]}`),
  delete: (url: string) =>
    request(app).delete(url).set("Authorization", `Bearer ${TOK[who]}`)
});

beforeEach(() => {
  jest.clearAllMocks();
  delete process.env.MASTER_COMPANY_ID;
  [
    apiKeyLimiter,
    apiCompanyLimiter,
    unofficialSendLimiter,
    unofficialScheduleLimiter
  ].forEach(limiter => limiter.reset());
  connection = {
    id: 7,
    companyId: 10,
    status: "CONNECTED",
    apiMode: "baileys"
  };
  (ValidateApiKeyService as jest.Mock).mockImplementation(async (t: string) => {
    if (t === TOK.revoked) {
      throw new AppError("ERR_API_KEY_ROLE_REVOKED", 403);
    }
    if (!CONTEXTS[t]) throw new AppError("ERR_API_KEY_INVALID", 401);
    return CONTEXTS[t];
  });
  (getUserGroupScope as jest.Mock).mockImplementation(
    async (userId: number) => ({
      queueIds: userId === 100 ? [1] : [],
      groupAccessIds: null,
      profile: "user"
    })
  );
  (Ticket.findOne as jest.Mock).mockImplementation(async ({ where }: any) => {
    const ticket = TICKETS[Number(where.id)];
    return ticket && ticket.companyId === where.companyId ? ticket : null;
  });
  (ShowTicketService as jest.Mock).mockImplementation(async (id: number) =>
    fullTicket(Number(id))
  );
  (Whatsapp.findByPk as jest.Mock).mockImplementation(async () => connection);
  (GetTicketServiceWindowService as jest.Mock).mockResolvedValue({
    open: true
  });
});

describe("/api/v1 authentication and tenancy", () => {
  it("requires a key", async () => {
    const res = await request(app).get("/api/v1/me");
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("ERR_API_KEY_MISSING");
  });

  it("returns 403 ERR_API_KEY_ROLE_REVOKED for a degraded owner", async () => {
    const res = await as("revoked").get("/api/v1/me");
    expect(res.status).toBe(403);
    expect(res.body.error).toBe("ERR_API_KEY_ROLE_REVOKED");
  });

  it("GET /me exposes the effective role without hashes", async () => {
    (User.findByPk as jest.Mock).mockResolvedValue({
      id: 101,
      name: "Admin",
      email: "a@example.com",
      profile: "admin",
      passwordHash: "should-not-leak"
    });
    (Company.findByPk as jest.Mock).mockResolvedValue({
      id: 10,
      name: "Acme",
      status: true,
      whatsappMode: "normal"
    });
    const res = await as("admin").get("/api/v1/me");
    expect(res.status).toBe(200);
    expect(res.body.effectiveRole).toBe("admin");
    expect(res.body.company.id).toBe(10);
    const raw = JSON.stringify(res.body);
    expect(raw).not.toContain("secret-hash");
    expect(raw).not.toContain("should-not-leak");
  });

  it.each([
    ["query", (r: any) => r.get("/api/v1/contacts?companyId=20")],
    ["body", (r: any) => r.post("/api/v1/tags").send({ companyId: 20 })],
    ["header", (r: any) => r.get("/api/v1/queues").set("X-Company-Id", "20")]
  ])(
    "rejects a foreign companyId in the %s (user/admin/superadmin)",
    async (_w, call) => {
      // eslint-disable-next-line no-restricted-syntax
      for (const who of ["user", "admin", "super"] as const) {
        const res = await call(as(who));
        expect(res.status).toBe(403);
        expect(res.body.error).toBe("ERR_TARGET_COMPANY_FORBIDDEN");
      }
    }
  );

  it("serves a public OpenAPI document covering v1, api-keys and roles", async () => {
    const res = await request(app).get("/api/v1/openapi.json");
    expect(res.status).toBe(200);
    expect(res.body.paths["/api/v1/me"]).toBeDefined();
    expect(res.body.paths["/api-keys"].post).toBeDefined();
    expect(
      res.body.paths["/api/v1/admin/companies/{id}/status"].patch
    ).toBeDefined();
    expect(Object.keys(res.body["x-roles"])).toEqual([
      "user",
      "admin",
      "superadmin"
    ]);
  });
});

describe("/api/v1 tickets", () => {
  it("lists only tickets in the user's own queues", async () => {
    (ListTicketsService as jest.Mock).mockResolvedValue({
      tickets: [fullTicket(1), fullTicket(2)],
      count: 2
    });
    const res = await as("user").get(
      "/api/v1/tickets?queueIds=1,2&showAll=true"
    );
    expect(res.status).toBe(200);
    const args = (ListTicketsService as jest.Mock).mock.calls[0][0];
    expect(args.queueIds).toEqual([1]);
    expect(args.showAll).toBeUndefined();
    expect(args.companyId).toBe(10);
    expect(res.body.tickets.map((t: any) => t.id)).toEqual([1]);
    expect(res.body.tickets[0].user.socketSessions).toBeUndefined();
  });

  it("returns an empty list when the user has no requested queue", async () => {
    const res = await as("user").get("/api/v1/tickets?queueIds=2");
    expect(res.body).toEqual({ tickets: [], count: 0 });
    expect(ListTicketsService).not.toHaveBeenCalled();
  });

  it("isolates tickets by company and by queue", async () => {
    expect((await as("user").get("/api/v1/tickets/3")).status).toBe(404);
    expect((await as("admin").get("/api/v1/tickets/3")).status).toBe(404);
    const foreignQueue = await as("user").get("/api/v1/tickets/2");
    expect(foreignQueue.status).toBe(403);
    expect((await as("user").get("/api/v1/tickets/1")).status).toBe(200);
    expect((await as("admin").get("/api/v1/tickets/2")).status).toBe(200);
  });

  it("enforces allowedWhatsappIds", async () => {
    const res = await as("restricted").get("/api/v1/tickets/2");
    expect(res.status).toBe(403);
    expect(res.body.error).toBe("ERR_CONNECTION_NOT_ALLOWED_FOR_KEY");
    expect((await as("restricted").get("/api/v1/tickets/1")).status).toBe(200);
  });

  it("creates tickets for the key owner, only for own-company contacts", async () => {
    (Contact.findOne as jest.Mock).mockResolvedValueOnce(null);
    expect(
      (await as("user").post("/api/v1/tickets").send({ contactId: 52 })).status
    ).toBe(404);
    (Contact.findOne as jest.Mock).mockResolvedValue({ id: 50 });
    (CreateTicketService as jest.Mock).mockResolvedValue(fullTicket(1));
    const res = await as("user")
      .post("/api/v1/tickets")
      .send({ contactId: 50 });
    expect(res.status).toBe(201);
    expect(CreateTicketService).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 100, companyId: 10, contactId: 50 })
    );
    expect(
      (Contact.findOne as jest.Mock).mock.calls[1][0].where.companyId
    ).toBe(10);
  });

  it("lets a user update only own tickets", async () => {
    expect(
      (await as("user").put("/api/v1/tickets/2").send({ status: "closed" }))
        .status
    ).toBe(403);
    (UpdateTicketService as jest.Mock).mockResolvedValue({
      ticket: fullTicket(1)
    });
    const res = await as("user")
      .put("/api/v1/tickets/1")
      .send({ status: "closed", whatsappId: 99 });
    expect(res.status).toBe(200);
    expect(UpdateTicketService).toHaveBeenCalledWith({
      ticketData: { status: "closed" },
      ticketId: 1,
      reqUserId: 100
    });
  });

  it("allows DELETE only to admin+", async () => {
    expect((await as("user").delete("/api/v1/tickets/1")).status).toBe(403);
    (DeleteTicketService as jest.Mock).mockResolvedValue(TICKETS[1]);
    const res = await as("admin").delete("/api/v1/tickets/1");
    expect(res.status).toBe(200);
    expect(DeleteTicketService).toHaveBeenCalledWith("1");
  });
});

describe("/api/v1 ticket messages", () => {
  it("lists messages with the effective role and without raw payloads", async () => {
    (ListMessagesService as jest.Mock).mockResolvedValue({
      messages: [{ id: "m1", body: "hi", dataJson: '{"mediaKey":1}' }],
      count: 1,
      hasMore: false,
      nextId: null
    });
    const res = await as("user").get("/api/v1/tickets/1/messages");
    expect(res.status).toBe(200);
    expect(res.body.messages[0].dataJson).toBeUndefined();
    expect((ListMessagesService as jest.Mock).mock.calls[0][0]).toMatchObject({
      companyId: 10,
      accessUser: { id: 100, profile: "user", queueIds: [1] }
    });
  });

  it("sends text through the existing unofficial (Baileys) pipeline", async () => {
    const res = await as("user")
      .post("/api/v1/tickets/1/messages")
      .send({ body: "Olá" });
    expect(res.status).toBe(201);
    const [req] = (MessageController.store as jest.Mock).mock.calls[0];
    expect(req.params.ticketId).toBe("1");
    expect(req.body).toEqual({ body: "Olá", quotedMsgId: undefined });
  });

  it("refuses sending on someone else's ticket", async () => {
    const res = await as("user")
      .post("/api/v1/tickets/2/messages")
      .send({ body: "x" });
    expect(res.status).toBe(403);
    expect(MessageController.store).not.toHaveBeenCalled();
  });

  it("requires a CONNECTED connection", async () => {
    connection.status = "DISCONNECTED";
    const res = await as("admin")
      .post("/api/v1/tickets/1/messages")
      .send({ body: "x" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("ERR_WAPP_NOT_CONNECTED");
  });

  it("applies the anti-ban send limit in unofficial mode", async () => {
    let last: any;
    for (let i = 0; i < 21; i += 1) {
      last = await as("admin")
        .post("/api/v1/tickets/1/messages")
        .send({ body: "x" });
    }
    expect(last.status).toBe(429);
  });

  it("blocks free text outside the Meta 24h window (official)", async () => {
    connection.apiMode = "official";
    (GetTicketServiceWindowService as jest.Mock).mockResolvedValue({
      open: false
    });
    const res = await as("admin")
      .post("/api/v1/tickets/1/messages")
      .send({ body: "x" });
    expect(res.status).toBe(403);
    expect(res.body.error).toBe("ERR_META_WINDOW_CLOSED");
  });

  it("sends official text when the window is open", async () => {
    connection.apiMode = "official";
    const res = await as("admin")
      .post("/api/v1/tickets/1/messages")
      .send({ body: "x" });
    expect(res.status).toBe(201);
    expect(MessageController.store).toHaveBeenCalled();
  });

  it("sends templates only in official mode", async () => {
    const unofficial = await as("admin")
      .post("/api/v1/tickets/1/messages")
      .send({ type: "template", template: { name: "hello" } });
    expect(unofficial.status).toBe(400);
    expect(unofficial.body.error).toBe("ERR_WAPP_OFFICIAL_MODE_ONLY");
    connection.apiMode = "official";
    const res = await as("admin")
      .post("/api/v1/tickets/1/messages")
      .send({
        type: "template",
        template: { name: "hello", language: "pt_BR", parameters: ["Ana"] }
      });
    expect(res.status).toBe(201);
    expect(SendTicketTemplateService).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "hello",
        language: "pt_BR",
        parameters: ["Ana"],
        userId: 101
      })
    );
  });

  it("sends interactive menus in official mode and persists them", async () => {
    connection.apiMode = "official";
    const res = await as("admin")
      .post("/api/v1/tickets/1/messages")
      .send({
        type: "interactive",
        interactive: { body: "Escolha", options: [{ id: "1", title: "Sim" }] }
      });
    expect(res.status).toBe(201);
    expect(postMetaInteractiveMenu).toHaveBeenCalledWith(
      connection,
      "5511999999999",
      "Escolha",
      [{ id: "1", title: "Sim" }]
    );
    expect(PersistMetaOutboundMessageService).toHaveBeenCalledWith(
      expect.objectContaining({ wamid: "wamid.1", userId: 101 })
    );
  });

  it("edits, deletes and forwards only in unofficial mode", async () => {
    (Message.findOne as jest.Mock).mockResolvedValue({
      id: "m1",
      ticketId: 1,
      companyId: 10
    });
    (Contact.findOne as jest.Mock).mockResolvedValue({ id: 50 });
    expect(
      (await as("user").put("/api/v1/messages/m1").send({ body: "e" })).status
    ).toBe(200);
    expect(
      (MessageController.edit as jest.Mock).mock.calls[0][0].params
    ).toMatchObject({
      messageId: "m1"
    });
    expect((await as("user").delete("/api/v1/messages/m1")).status).toBe(200);
    const fwd = await as("user")
      .post("/api/v1/messages/m1/forward")
      .send({ contactId: 50 });
    expect(fwd.status).toBe(201);
    expect(
      (MessageController.forward as jest.Mock).mock.calls[0][0].body
    ).toEqual({
      contactId: 50,
      ticketId: 1,
      messageId: "m1",
      queueId: undefined
    });

    connection.apiMode = "official";
    // eslint-disable-next-line no-restricted-syntax
    for (const call of [
      as("user").put("/api/v1/messages/m1").send({ body: "e" }),
      as("user").delete("/api/v1/messages/m1"),
      as("user").post("/api/v1/messages/m1/forward").send({ contactId: 50 })
    ]) {
      const res = await call;
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED");
    }
  });

  it("does not find messages of another company", async () => {
    (Message.findOne as jest.Mock).mockResolvedValue(null);
    const res = await as("admin").delete("/api/v1/messages/m9");
    expect(res.status).toBe(404);
    expect((Message.findOne as jest.Mock).mock.calls[0][0].where).toEqual({
      id: "m9",
      companyId: 10
    });
  });
});

describe("/api/v1 internal chat", () => {
  it("creates chats only with users of the same company", async () => {
    (User.count as jest.Mock).mockResolvedValueOnce(1);
    const cross = await as("user")
      .post("/api/v1/chats")
      .send({ title: "t", users: [101, 200] });
    expect(cross.status).toBe(403);
    (User.count as jest.Mock).mockResolvedValueOnce(1);
    (CreateChatService as jest.Mock).mockResolvedValue({ id: 9, users: [] });
    const ok = await as("user")
      .post("/api/v1/chats")
      .send({ title: "t", users: [101] });
    expect(ok.status).toBe(201);
    expect(CreateChatService).toHaveBeenCalledWith(
      expect.objectContaining({ ownerId: 100, companyId: 10 })
    );
  });

  it("requires same company and membership to read or post", async () => {
    (Chat.findOne as jest.Mock).mockResolvedValueOnce(null);
    expect((await as("user").get("/api/v1/chats/9/messages")).status).toBe(404);
    (Chat.findOne as jest.Mock).mockResolvedValue({ id: 9, companyId: 10 });
    (ChatUser.count as jest.Mock).mockResolvedValueOnce(0);
    expect((await as("user").get("/api/v1/chats/9/messages")).status).toBe(403);
    (ChatUser.count as jest.Mock).mockResolvedValueOnce(0);
    expect(
      (await as("user").post("/api/v1/chats/9/messages").send({ message: "x" }))
        .status
    ).toBe(403);
    (ChatUser.count as jest.Mock).mockResolvedValue(1);
    (FindMessages as jest.Mock).mockResolvedValue({
      records: [],
      count: 0,
      hasMore: false
    });
    expect((await as("user").get("/api/v1/chats/9/messages")).status).toBe(200);
    const post = await as("user")
      .post("/api/v1/chats/9/messages")
      .send({ message: "oi" });
    expect(post.status).toBe(201);
    expect(ChatController.saveMessage).toHaveBeenCalled();
    expect((Chat.findOne as jest.Mock).mock.calls[0][0].where).toEqual({
      id: 9,
      companyId: 10
    });
  });

  it("lists chat contacts of the own company", async () => {
    (User.findAll as jest.Mock).mockResolvedValue([
      { id: 101, name: "A", email: "a@example.com", passwordHash: "x" }
    ]);
    const res = await as("user").get("/api/v1/chats/contacts");
    expect(res.status).toBe(200);
    expect(res.body.contacts[0].passwordHash).toBeUndefined();
    expect((User.findAll as jest.Mock).mock.calls[0][0].where.companyId).toBe(
      10
    );
  });
});

describe("/api/v1 contacts", () => {
  it("lists contacts of the key company", async () => {
    (ListContactsService as jest.Mock).mockResolvedValue({
      contacts: [],
      count: 0,
      hasMore: false
    });
    expect((await as("user").get("/api/v1/contacts")).status).toBe(200);
    expect((ListContactsService as jest.Mock).mock.calls[0][0].companyId).toBe(
      10
    );
  });

  it("isolates contacts by company and restricts DELETE to admin+", async () => {
    (Contact.count as jest.Mock).mockResolvedValueOnce(0);
    expect((await as("admin").get("/api/v1/contacts/99")).status).toBe(404);
    expect((await as("user").delete("/api/v1/contacts/50")).status).toBe(403);
    (Contact.count as jest.Mock).mockResolvedValue(1);
    const res = await as("admin").delete("/api/v1/contacts/50");
    expect(res.status).toBe(200);
    expect(res.body.params.contactId).toBe("50");
  });

  it("creates and updates with whitelisted fields", async () => {
    const created = await as("user")
      .post("/api/v1/contacts")
      .send({ name: "Ana", number: "5511988887777", isGroup: true });
    expect(created.status).toBe(201);
    expect(created.body.body).toEqual({
      name: "Ana",
      number: "5511988887777",
      isGroup: false
    });
    (Contact.count as jest.Mock).mockResolvedValue(1);
    (Contact.findByPk as jest.Mock).mockResolvedValue({
      id: 50,
      number: "5511900000000",
      isGroup: false
    });
    const updated = await as("user")
      .put("/api/v1/contacts/50")
      .send({ name: "Bia", profilePicUrl: "x" });
    expect(updated.body.body).toEqual({
      name: "Bia",
      number: "5511900000000",
      isGroup: false
    });
  });
});

describe("/api/v1 schedules", () => {
  it("refuses official companies/connections", async () => {
    (Whatsapp.count as jest.Mock).mockResolvedValue(1);
    const res = await as("admin")
      .post("/api/v1/schedules")
      .send({ body: "x", contactIds: [1] });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED");
    (assertScheduleProvider as jest.Mock).mockRejectedValueOnce(
      new AppError("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED", 400)
    );
    expect(
      (await as("admin").post("/api/v1/schedules").send({ body: "x" })).status
    ).toBe(400);
  });

  it("creates unofficial schedules with cadence locks", async () => {
    (Whatsapp.count as jest.Mock).mockResolvedValue(0);
    expect(
      (await as("admin").post("/api/v1/schedules").send({ body: "x" })).status
    ).toBe(201);
    const many = await as("admin")
      .post("/api/v1/schedules")
      .send({
        body: "x",
        contactIds: Array.from({ length: 501 }, (_, i) => i + 1)
      });
    expect(many.body.error).toBe("ERR_SCHEDULE_TOO_MANY_CONTACTS");
    const spoof = await as("admin")
      .post("/api/v1/schedules")
      .send({ body: "x", userId: 1 });
    expect(spoof.body.error).toBe("ERR_UNKNOWN_FIELD");
    let last: any;
    for (let i = 0; i < 10; i += 1) {
      last = await as("admin").post("/api/v1/schedules").send({ body: "x" });
    }
    expect(last.status).toBe(429);
  });

  it("restricts users to their own schedules", async () => {
    const list = await as("user").get("/api/v1/schedules");
    expect(list.body.query.userId).toBe("100");
    (Schedule.findOne as jest.Mock).mockResolvedValue({ id: 5, userId: 101 });
    expect((await as("user").get("/api/v1/schedules/5")).status).toBe(403);
    expect((await as("admin").get("/api/v1/schedules/5")).status).toBe(200);
    (Schedule.findOne as jest.Mock).mockResolvedValue(null);
    expect((await as("admin").delete("/api/v1/schedules/6")).status).toBe(404);
  });
});

describe("/api/v1 queues, options and flow", () => {
  it("lets user read queues and only admin+ write", async () => {
    (ListQueuesService as jest.Mock).mockResolvedValue([]);
    expect((await as("user").get("/api/v1/queues")).status).toBe(200);
    expect(
      (await as("user").post("/api/v1/queues").send({ name: "Q" })).status
    ).toBe(403);
    (Whatsapp.count as jest.Mock).mockResolvedValueOnce(0);
    const foreign = await as("admin")
      .post("/api/v1/queues")
      .send({ name: "Q", color: "#fff", whatsappIds: [9] });
    expect(foreign.status).toBe(404);
    (CreateQueueService as jest.Mock).mockResolvedValue({ id: 3 });
    const ok = await as("admin")
      .post("/api/v1/queues")
      .send({ name: "Q", color: "#fff" });
    expect(ok.status).toBe(201);
    expect((CreateQueueService as jest.Mock).mock.calls[0][0].companyId).toBe(
      10
    );
  });

  it("keeps options inside the queue of the URL", async () => {
    (Queue.findOne as jest.Mock).mockResolvedValue({ id: 1, companyId: 10 });
    (QueueOption.findOne as jest.Mock).mockResolvedValue({
      id: 70,
      queueId: 2
    });
    expect(
      (await as("admin").delete("/api/v1/queues/1/options/70")).status
    ).toBe(404);
    expect(
      (
        await as("admin")
          .post("/api/v1/queues/1/options")
          .send({ title: "A", parentId: 70 })
      ).status
    ).toBe(404);
    (QueueOption.findOne as jest.Mock).mockResolvedValue({
      id: 71,
      queueId: 1
    });
    expect(
      (await as("admin").delete("/api/v1/queues/1/options/71")).status
    ).toBe(200);
    expect(DeleteOptionService).toHaveBeenCalledWith(71);
    (CreateOptionService as jest.Mock).mockResolvedValue({ id: 72 });
    expect(
      (await as("admin").post("/api/v1/queues/1/options").send({ title: "B" }))
        .status
    ).toBe(201);
    expect(
      (await as("user").post("/api/v1/queues/1/options").send({ title: "B" }))
        .status
    ).toBe(403);
    (Queue.findOne as jest.Mock).mockResolvedValue(null);
    expect((await as("admin").get("/api/v1/queues/5/options")).status).toBe(
      404
    );
  });

  it("reads the flow as user and publishes only as admin+", async () => {
    (Queue.findOne as jest.Mock).mockResolvedValue({ id: 1, companyId: 10 });
    (carregarFluxo as jest.Mock).mockResolvedValue({ nodes: [] });
    (publicarFluxo as jest.Mock).mockResolvedValue({ nodes: [] });
    expect((await as("user").get("/api/v1/queues/1/flow")).status).toBe(200);
    expect(
      (await as("user").put("/api/v1/queues/1/flow").send({})).status
    ).toBe(403);
    expect(
      (await as("admin").put("/api/v1/queues/1/flow").send({})).status
    ).toBe(200);
    expect(publicarFluxo).toHaveBeenCalledWith(1, 10, {});
  });
});

describe("/api/v1 tags and quick messages", () => {
  it("reads as user, writes as admin+", async () => {
    (ListTagService as jest.Mock).mockResolvedValue({ tags: [] });
    expect((await as("user").get("/api/v1/tags")).status).toBe(200);
    expect(
      (await as("user").post("/api/v1/tags").send({ name: "t" })).status
    ).toBe(403);
    (CreateTagService as jest.Mock).mockResolvedValue({ id: 1 });
    expect(
      (
        await as("admin")
          .post("/api/v1/tags")
          .send({ name: "t", color: "#000" })
      ).status
    ).toBe(201);
    expect((CreateTagService as jest.Mock).mock.calls[0][0].companyId).toBe(10);
    expect(
      (await as("user").post("/api/v1/quick-messages").send({ shortcode: "a" }))
        .status
    ).toBe(403);
    (QuickMessage.findOne as jest.Mock).mockResolvedValue(null);
    expect((await as("admin").delete("/api/v1/quick-messages/4")).status).toBe(
      404
    );
    expect((QuickMessage.findOne as jest.Mock).mock.calls[0][0].where).toEqual({
      id: 4,
      companyId: 10
    });
  });
});

describe("/api/v1 whatsapps (sanitized)", () => {
  const leaky = {
    id: 7,
    name: "Main",
    companyId: 10,
    status: "CONNECTED",
    session: '{"creds":"secret"}',
    qrcode: "2@pairing",
    metaAccessToken: "EAAG-secret",
    facebookUserToken: "fb-secret",
    tokenMeta: "meta-secret"
  };

  it("lists without session or secrets and honours allowedWhatsappIds", async () => {
    (ListWhatsAppsService as jest.Mock).mockResolvedValue([
      leaky,
      { ...leaky, id: 8 }
    ]);
    const res = await as("user").get("/api/v1/whatsapps");
    expect(res.status).toBe(200);
    const raw = JSON.stringify(res.body);
    ["secret", "2@pairing", "session"].forEach(word =>
      expect(raw).not.toContain(word)
    );
    const restricted = await as("restricted").get("/api/v1/whatsapps");
    expect(restricted.body.whatsapps.map((w: any) => w.id)).toEqual([7]);
  });

  it("shows details only to admin+, sanitized", async () => {
    expect((await as("user").get("/api/v1/whatsapps/7")).status).toBe(403);
    (Whatsapp.count as jest.Mock).mockResolvedValue(1);
    (ShowWhatsAppService as jest.Mock).mockResolvedValue(leaky);
    const res = await as("admin").get("/api/v1/whatsapps/7");
    expect(res.status).toBe(200);
    expect(ShowWhatsAppService).toHaveBeenCalledWith(7, { hideSession: true });
    expect(JSON.stringify(res.body)).not.toMatch(/secret|session|pairing/);
    (Whatsapp.count as jest.Mock).mockResolvedValue(0);
    expect((await as("admin").get("/api/v1/whatsapps/9")).status).toBe(404);
  });

  it("updates without letting session/status through", async () => {
    (Whatsapp.count as jest.Mock).mockResolvedValue(1);
    (ShowWhatsAppService as jest.Mock).mockResolvedValue(leaky);
    (UpdateWhatsAppService as jest.Mock).mockResolvedValue({
      whatsapp: leaky,
      oldDefaultWhatsapp: null
    });
    const res = await as("admin")
      .put("/api/v1/whatsapps/7")
      .send({ name: "New", session: "hijack", status: "CONNECTED" });
    expect(res.status).toBe(200);
    expect((UpdateWhatsAppService as jest.Mock).mock.calls[0][0]).toEqual({
      whatsappData: { name: "New" },
      whatsappId: "7",
      companyId: 10
    });
    expect(JSON.stringify(res.body)).not.toMatch(/secret|session/);
  });
});

describe("/api/v1 users", () => {
  it("is admin+ only", async () => {
    expect((await as("user").get("/api/v1/users")).status).toBe(403);
  });

  it("lists own-company users without super users or password hashes", async () => {
    (User.findAndCountAll as jest.Mock).mockResolvedValue({
      rows: [{ id: 3, name: "U", passwordHash: "h", tokenVersion: 2 }],
      count: 1
    });
    const res = await as("admin").get("/api/v1/users");
    expect(res.status).toBe(200);
    const { where } = (User.findAndCountAll as jest.Mock).mock.calls[0][0];
    expect(where.companyId).toBe(10);
    expect(where.super).toBeDefined();
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|tokenVersion/);
  });

  it("never creates super users and requires a valid profile", async () => {
    const sup = await as("admin").post("/api/v1/users").send({
      name: "X",
      email: "x@example.com",
      password: "123456",
      profile: "admin",
      super: true
    });
    expect(sup.status).toBe(400);
    expect(sup.body.error).toBe("ERR_UNKNOWN_FIELD");
    const noProfile = await as("admin")
      .post("/api/v1/users")
      .send({ name: "X", email: "x@example.com", password: "123456" });
    expect(noProfile.body.error).toBe("ERR_INVALID_PROFILE");
    const badProfile = await as("admin").post("/api/v1/users").send({
      name: "X",
      email: "x@example.com",
      password: "123456",
      profile: "root"
    });
    expect(badProfile.body.error).toBe("ERR_INVALID_PROFILE");
    (CreateUserService as jest.Mock).mockResolvedValue({ id: 30 });
    (User.findByPk as jest.Mock).mockResolvedValue({
      id: 30,
      name: "X",
      profile: "user",
      companyId: 10,
      passwordHash: "h",
      queues: []
    });
    const ok = await as("admin").post("/api/v1/users").send({
      name: "X",
      email: "x@example.com",
      password: "123456",
      profile: "user"
    });
    expect(ok.status).toBe(201);
    expect((CreateUserService as jest.Mock).mock.calls[0][0]).toMatchObject({
      companyId: 10,
      profile: "user"
    });
    expect(ok.body.passwordHash).toBeUndefined();
  });

  it("never edits or deletes super users, user 1 or other companies", async () => {
    (User.findOne as jest.Mock).mockResolvedValueOnce({
      id: 7,
      super: true,
      companyId: 10
    });
    expect(
      (await as("admin").put("/api/v1/users/7").send({ name: "Y" })).status
    ).toBe(403);
    (User.findOne as jest.Mock).mockResolvedValueOnce({ id: 1, companyId: 10 });
    expect((await as("admin").delete("/api/v1/users/1")).status).toBe(403);
    (User.findOne as jest.Mock).mockResolvedValueOnce(null);
    expect((await as("admin").delete("/api/v1/users/200")).status).toBe(404);
    expect(DeleteUserService).not.toHaveBeenCalled();
    (User.findOne as jest.Mock).mockResolvedValueOnce({
      id: 8,
      companyId: 10,
      queues: [{ id: 1 }]
    });
    (User.findByPk as jest.Mock).mockResolvedValue({ id: 8, queues: [] });
    const put = await as("admin").put("/api/v1/users/8").send({ name: "Z" });
    expect(put.status).toBe(200);
    expect((UpdateUserService as jest.Mock).mock.calls[0][0]).toMatchObject({
      userId: 8,
      requestUserId: 101,
      userData: { name: "Z", queueIds: [1] }
    });
    (User.findOne as jest.Mock).mockResolvedValueOnce({ id: 8, companyId: 10 });
    expect(
      (await as("admin").put("/api/v1/users/8").send({ super: true })).status
    ).toBe(400);
  });
});

describe("/api/v1 settings", () => {
  it("lists only public company settings and masks secrets", async () => {
    (Setting.findAll as jest.Mock).mockResolvedValue([
      { key: "openAiKey", value: "sk-secret" },
      { key: "userRating", value: "enabled" }
    ]);
    const res = await as("admin").get("/api/v1/settings");
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toContain("sk-secret");
    expect(res.body.settings[1].value).toBe("enabled");
    const { where } = (Setting.findAll as jest.Mock).mock.calls[0][0];
    expect(where.companyId).toBe(10);
    expect((await as("user").get("/api/v1/settings")).status).toBe(403);
  });

  it("blocks internal _* keys and the legacy apiToken", async () => {
    // eslint-disable-next-line no-restricted-syntax
    for (const key of ["_mcpEnabled", "apiToken"]) {
      const res = await as("admin")
        .put("/api/v1/settings")
        .send({ key, value: "x" });
      expect(res.status).toBe(403);
    }
    expect(
      (
        await as("super")
          .put("/api/v1/settings/_platformApiKey")
          .send({ value: "x" })
      ).status
    ).toBe(403);
    (UpdateSettingService as jest.Mock).mockResolvedValue({ value: "enabled" });
    const ok = await as("admin")
      .put("/api/v1/settings")
      .send({ settings: { userRating: "enabled" } });
    expect(ok.status).toBe(200);
    expect(UpdateSettingService).toHaveBeenCalledWith({
      key: "userRating",
      value: "enabled",
      companyId: 10
    });
  });
});

describe("/api/v1/admin (superadmin only)", () => {
  it("returns 403 to user and admin keys", async () => {
    // eslint-disable-next-line no-restricted-syntax
    for (const who of ["user", "admin", "other"] as const) {
      // eslint-disable-next-line no-restricted-syntax
      for (const url of ["/api/v1/admin/companies", "/api/v1/admin/plans"]) {
        const res = await as(who).get(url);
        expect(res.status).toBe(403);
      }
    }
    expect(ListCompaniesService).not.toHaveBeenCalled();
    (ListCompaniesService as jest.Mock).mockResolvedValue({ companies: [] });
    expect((await as("super").get("/api/v1/admin/companies")).status).toBe(200);
  });

  it("protects the master company and id 1", async () => {
    const del = await as("super").delete("/api/v1/admin/companies/1?confirm=x");
    expect(del.status).toBe(403);
    expect(del.body.error).toBe("ERR_PROTECTED_COMPANY");
    const off = await as("super")
      .patch("/api/v1/admin/companies/1/status")
      .send({ status: false });
    expect(off.status).toBe(403);
    const putOff = await as("super")
      .put("/api/v1/admin/companies/1")
      .send({ status: false });
    expect(putOff.status).toBe(403);
    process.env.MASTER_COMPANY_ID = "3";
    expect(
      (await as("super").delete("/api/v1/admin/companies/3?confirm=x")).status
    ).toBe(403);
    expect(
      (
        await as("super")
          .patch("/api/v1/admin/companies/3/status")
          .send({ status: false })
      ).status
    ).toBe(403);
    expect(DeleteCompanyService).not.toHaveBeenCalled();
  });

  it("activates/deactivates other companies", async () => {
    (ShowCompanyService as jest.Mock).mockResolvedValue({ id: 20, name: "B" });
    (UpdateCompanyService as jest.Mock).mockResolvedValue({
      id: 20,
      status: false
    });
    const res = await as("super")
      .patch("/api/v1/admin/companies/20/status")
      .send({ status: false });
    expect(res.status).toBe(200);
    expect(UpdateCompanyService).toHaveBeenCalledWith({
      id: 20,
      name: "B",
      status: false
    });
    expect(
      (
        await as("super")
          .patch("/api/v1/admin/companies/20/status")
          .send({ status: "no" })
      ).status
    ).toBe(400);
  });

  it("deletes only inactive companies with name confirmation", async () => {
    (ShowCompanyService as jest.Mock).mockResolvedValue({
      id: 20,
      name: "Beta",
      status: true
    });
    expect(
      (await as("super").delete("/api/v1/admin/companies/20?confirm=Beta"))
        .status
    ).toBe(409);
    (ShowCompanyService as jest.Mock).mockResolvedValue({
      id: 20,
      name: "Beta",
      status: false
    });
    expect(
      (await as("super").delete("/api/v1/admin/companies/20?confirm=Other"))
        .status
    ).toBe(400);
    expect(
      (await as("super").delete("/api/v1/admin/companies/20?confirm=Beta"))
        .status
    ).toBe(200);
    expect(DeleteCompanyService).toHaveBeenCalledWith("20");
  });

  it("creates companies only with an explicit admin password", async () => {
    const noPass = await as("super")
      .post("/api/v1/admin/companies")
      .send({ name: "Gamma", email: "g@example.com" });
    expect(noPass.status).toBe(400);
    const unknown = await as("super").post("/api/v1/admin/companies").send({
      name: "Gamma",
      email: "g@example.com",
      password: "longpass1",
      super: true
    });
    expect(unknown.body.error).toBe("ERR_UNKNOWN_FIELD");
    (CreateCompanyService as jest.Mock).mockResolvedValue({ id: 30 });
    const ok = await as("super")
      .post("/api/v1/admin/companies")
      .send({ name: "Gamma", email: "g@example.com", password: "longpass1" });
    expect(ok.status).toBe(201);
  });

  it("refuses deleting plans with linked companies and uses the URL id", async () => {
    (ShowPlanService as jest.Mock).mockResolvedValue({ id: 4 });
    (Company.count as jest.Mock).mockResolvedValueOnce(2);
    const inUse = await as("super").delete("/api/v1/admin/plans/4");
    expect(inUse.status).toBe(409);
    expect(inUse.body.error).toBe("ERR_PLAN_IN_USE");
    expect(DeletePlanService).not.toHaveBeenCalled();
    (Company.count as jest.Mock).mockResolvedValueOnce(0);
    expect((await as("super").delete("/api/v1/admin/plans/4")).status).toBe(
      200
    );
    expect(DeletePlanService).toHaveBeenCalledWith("4");
    (UpdatePlanService as jest.Mock).mockResolvedValue({ id: 4 });
    const put = await as("super")
      .put("/api/v1/admin/plans/4")
      .send({ name: "Pro" });
    expect(put.status).toBe(200);
    expect(UpdatePlanService).toHaveBeenCalledWith({ name: "Pro", id: 4 });
    const bodyId = await as("super")
      .put("/api/v1/admin/plans/4")
      .send({ id: 9, name: "Pro" });
    expect(bodyId.status).toBe(400);
    expect(Plan.count).not.toHaveBeenCalled();
  });
});
