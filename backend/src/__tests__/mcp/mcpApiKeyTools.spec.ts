/* eslint-disable @typescript-eslint/no-explicit-any */
// Package exports use explicit .js paths even when compiled from TypeScript.
// eslint-disable-next-line import/no-unresolved
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
// eslint-disable-next-line import/no-unresolved
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import ApiKey from "../../models/ApiKey";
import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import Company from "../../models/Company";
import McpAudit from "../../models/McpAudit";
import Message from "../../models/Message";
import Plan from "../../models/Plan";
import Schedule from "../../models/Schedule";
import Setting from "../../models/Setting";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import { createServer } from "../../services/McpServices/McpServerService";
import { McpApiKeyContext } from "../../services/McpServices/McpAuth";
import {
  unofficialScheduleLimiter,
  unofficialSendLimiter
} from "../../services/ApiKeyServices/rateLimiter";
import * as MessageController from "../../controllers/MessageController";
import * as ScheduleController from "../../controllers/ScheduleController";
import ShowTicketService from "../../services/TicketServices/ShowTicketService";
import ListTicketsService from "../../services/TicketServices/ListTicketsService";
import GetTicketServiceWindowService from "../../services/TicketServices/TicketServiceWindowService";
import { getUserGroupScope } from "../../services/WhatsappGroupServices/GroupAccessService";
import SendTicketTemplateService from "../../services/MetaWhatsAppServices/SendTicketTemplateService";
import { postMetaInteractiveMenu } from "../../services/MetaWhatsAppServices/SendMetaInteractiveMessageService";
import PersistMetaOutboundMessageService from "../../services/MetaWhatsAppServices/PersistMetaOutboundMessageService";
import ListWhatsAppsService from "../../services/WhatsappService/ListWhatsAppsService";
import UpdateUserService from "../../services/UserServices/UpdateUserService";
import UpdateSettingService from "../../services/SettingServices/UpdateSettingService";
import CreateCompanyService from "../../services/CompanyService/CreateCompanyService";
import DeleteCompanyService from "../../services/CompanyService/DeleteCompanyService";
import ShowCompanyService from "../../services/CompanyService/ShowCompanyService";
import UpdateCompanyService from "../../services/CompanyService/UpdateCompanyService";
import CreatePlanService from "../../services/PlanService/CreatePlanService";
import DeletePlanService from "../../services/PlanService/DeletePlanService";
import ShowPlanService from "../../services/PlanService/ShowPlanService";
import { assertScheduleProvider } from "../../services/ScheduleServices/assertScheduleProvider";
import QuickMessageFindService from "../../services/QuickMessageService/FindService";
import QuickMessageDeleteService from "../../services/QuickMessageService/DeleteService";
import {
  getTicketzContext,
  listConversations,
  readConversation
} from "../../services/McpServices/McpDataService";

function mockDefault() {
  return { __esModule: true, default: jest.fn() };
}

jest.mock("../../middleware/isCompliant", () => ({
  __esModule: true,
  default: (_req: any, _res: any, next: any) => next()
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
jest.mock("../../controllers/MessageController", () => {
  const send = (_req: any, res: any) => res.send();
  return {
    store: jest.fn(send),
    edit: jest.fn(send),
    remove: jest.fn(send),
    forward: jest.fn(send)
  };
});
jest.mock("../../controllers/ScheduleController", () => ({
  index: jest.fn((req: any, res: any) =>
    res.json({ schedules: [], query: req.query })
  ),
  show: jest.fn(),
  store: jest.fn(),
  update: jest.fn(),
  remove: jest.fn((req: any, res: any) =>
    res.json({ deleted: req.params.scheduleId })
  )
}));
jest.mock("../../services/McpServices/McpDataService", () => ({
  __esModule: true,
  ...jest.requireActual("../../services/McpServices/McpDataService"),
  getTicketzContext: jest.fn(),
  listConversations: jest.fn(),
  readConversation: jest.fn(),
  readConversations: jest.fn()
}));
jest.mock("../../services/TicketServices/ShowTicketService", () =>
  mockDefault()
);
jest.mock("../../services/TicketServices/ListTicketsService", () =>
  mockDefault()
);
jest.mock("../../services/TicketServices/TicketServiceWindowService", () =>
  mockDefault()
);
jest.mock("../../services/WhatsappGroupServices/GroupAccessService", () => ({
  __esModule: true,
  getUserGroupScope: jest.fn(),
  hasGroupAccess: jest.fn().mockResolvedValue(false)
}));
jest.mock("../../services/MetaWhatsAppServices/SendTicketTemplateService", () =>
  mockDefault()
);
jest.mock(
  "../../services/MetaWhatsAppServices/SendMetaInteractiveMessageService",
  () => ({ __esModule: true, postMetaInteractiveMenu: jest.fn() })
);
jest.mock(
  "../../services/MetaWhatsAppServices/PersistMetaOutboundMessageService",
  () => mockDefault()
);
jest.mock("../../services/WhatsappService/ListWhatsAppsService", () =>
  mockDefault()
);
jest.mock("../../services/UserServices/UpdateUserService", () => mockDefault());
jest.mock("../../services/SettingServices/UpdateSettingService", () =>
  mockDefault()
);
jest.mock("../../services/CompanyService/CreateCompanyService", () =>
  mockDefault()
);
jest.mock("../../services/CompanyService/DeleteCompanyService", () =>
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
jest.mock("../../services/PlanService/ShowPlanService", () => mockDefault());
jest.mock("../../services/ScheduleServices/assertScheduleProvider", () => ({
  __esModule: true,
  assertScheduleProvider: jest.fn()
}));
jest.mock("../../services/QuickMessageService/FindService", () =>
  mockDefault()
);
jest.mock("../../services/QuickMessageService/DeleteService", () =>
  mockDefault()
);

type Role = "user" | "admin" | "superadmin";

const OWNERS: Record<Role, Record<string, any>> = {
  user: { id: 20, profile: "user", super: false, companyId: 2 },
  admin: { id: 21, profile: "admin", super: false, companyId: 2 },
  superadmin: { id: 1, profile: "admin", super: true, companyId: 1 }
};

const ctx = (
  role: Role,
  overrides: Partial<McpApiKeyContext> = {}
): McpApiKeyContext => ({
  kind: "api_key",
  apiKeyId: { user: 100, admin: 101, superadmin: 102 }[role],
  apiKeyName: `${role} key`,
  keyRole: role,
  effectiveRole: role,
  userId: OWNERS[role].id,
  companyId: OWNERS[role].companyId,
  scopes: null,
  allowedWhatsappIds: null,
  ...overrides
});

let owner: Record<string, any>;
let keyRecord: Record<string, any>;

type ToolResult = {
  isError?: boolean;
  content?: Array<{ type: string; text?: string }>;
  structuredContent?: { result: Record<string, any> };
};

let open: Array<() => Promise<void>> = [];

const connect = async (auth: McpApiKeyContext): Promise<Client> => {
  owner = { ...OWNERS[auth.effectiveRole] };
  keyRecord = {
    id: auth.apiKeyId,
    companyId: auth.companyId,
    userId: auth.userId,
    role: auth.keyRole,
    revokedAt: null,
    expiresAt: null
  };
  const server = createServer(auth);
  const client = new Client({ name: "spec", version: "1.0.0" });
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair();
  await Promise.all([
    server.connect(serverTransport),
    client.connect(clientTransport)
  ]);
  await client.listTools();
  open.push(async () => {
    await client.close();
    await server.close();
  });
  return client;
};

const call = async (
  client: Client,
  name: string,
  args: Record<string, unknown> = {}
): Promise<ToolResult> =>
  (await client.callTool({ name, arguments: args })) as ToolResult;

const errorCode = (result: ToolResult): string | undefined =>
  result.isError ? result.content?.[0]?.text : undefined;

const data = (result: ToolResult): Record<string, any> => {
  expect(result.isError).toBeFalsy();
  return result.structuredContent.result;
};

const ticket = (overrides: Record<string, any> = {}) => ({
  id: 50,
  companyId: 2,
  userId: 20,
  queueId: 3,
  status: "open",
  isGroup: false,
  contactId: 9,
  whatsappId: 4,
  channel: "whatsapp",
  contact: { id: 9, number: "5511999999999", groupMode: null },
  ...overrides
});

const connection = (apiMode: "official" | "baileys") => ({
  id: 4,
  companyId: 2,
  status: "CONNECTED",
  apiMode,
  session: "baileys-credentials",
  tokenMeta: "meta-token"
});

const useTicket = (
  current: Record<string, any>,
  mode: "official" | "baileys"
): void => {
  jest
    .spyOn(Ticket, "findOne")
    .mockImplementation((async (options: any) =>
      options?.where?.companyId === current.companyId &&
      Number(options?.where?.id) === current.id
        ? { id: current.id }
        : null) as any);
  (ShowTicketService as jest.Mock).mockResolvedValue(current);
  jest.spyOn(Whatsapp, "findByPk").mockResolvedValue(connection(mode) as any);
};

beforeEach(() => {
  process.env.MASTER_COMPANY_ID = "1";
  jest.clearAllMocks();
  unofficialSendLimiter.reset();
  unofficialScheduleLimiter.reset();
  jest.spyOn(McpAudit, "create").mockResolvedValue(undefined as any);
  jest
    .spyOn(ApiKey, "findByPk")
    .mockImplementation((async () => keyRecord) as any);
  jest.spyOn(User, "findByPk").mockImplementation((async () => owner) as any);
  (getUserGroupScope as jest.Mock).mockResolvedValue({
    queueIds: [3],
    groupAccessIds: null
  });
  (assertScheduleProvider as jest.Mock).mockResolvedValue(undefined);
  jest.spyOn(Whatsapp, "count").mockResolvedValue(0 as any);
});

afterEach(async () => {
  await Promise.all(open.map(close => close()));
  open = [];
  jest.restoreAllMocks();
});

describe("official mode (Meta Cloud API)", () => {
  it("send_message outside the 24h window returns ERR_META_WINDOW_CLOSED and sends nothing", async () => {
    useTicket(ticket(), "official");
    (GetTicketServiceWindowService as jest.Mock).mockResolvedValue({
      open: false
    });
    const client = await connect(ctx("user"));
    const result = await call(client, "send_message", {
      ticket_id: 50,
      body: "Olá"
    });
    expect(errorCode(result)).toBe("ERR_META_WINDOW_CLOSED");
    expect(MessageController.store).not.toHaveBeenCalled();
  });

  it("send_message inside the window delegates to the same session sender", async () => {
    useTicket(ticket(), "official");
    (GetTicketServiceWindowService as jest.Mock).mockResolvedValue({
      open: true
    });
    const client = await connect(ctx("user"));
    const result = await call(client, "send_message", {
      ticket_id: 50,
      body: "Olá"
    });
    expect(data(result)).toEqual({ sent: true, type: "text" });
    const [req] = (MessageController.store as jest.Mock).mock.calls[0];
    expect(req.params.ticketId).toBe("50");
    expect(req.body).toEqual({ body: "Olá", quotedMsgId: undefined });
    expect(req.user).toEqual(
      expect.objectContaining({ id: "20", profile: "user", companyId: 2 })
    );
  });

  it("send_message with options sends an interactive menu", async () => {
    useTicket(ticket(), "official");
    (GetTicketServiceWindowService as jest.Mock).mockResolvedValue({
      open: true
    });
    (postMetaInteractiveMenu as jest.Mock).mockResolvedValue("wamid.1");
    const client = await connect(ctx("admin"));
    const result = await call(client, "send_message", {
      ticket_id: 50,
      body: "Escolha",
      options: [
        { id: "a", title: "Sim" },
        { id: "b", title: "Não" }
      ]
    });
    expect(data(result)).toEqual(
      expect.objectContaining({ sent: true, type: "interactive" })
    );
    expect(postMetaInteractiveMenu).toHaveBeenCalledWith(
      expect.objectContaining({ apiMode: "official" }),
      "5511999999999",
      "Escolha",
      [
        { id: "a", title: "Sim" },
        { id: "b", title: "Não" }
      ]
    );
    expect(PersistMetaOutboundMessageService).toHaveBeenCalled();
  });

  it("send_template_message sends the approved template", async () => {
    useTicket(ticket(), "official");
    const client = await connect(ctx("user"));
    const result = await call(client, "send_template_message", {
      ticket_id: 50,
      template_name: "boas_vindas",
      language: "pt_BR",
      parameters: ["Ana"]
    });
    expect(data(result)).toEqual({ sent: true, type: "template" });
    expect(SendTicketTemplateService).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "boas_vindas",
        language: "pt_BR",
        parameters: ["Ana"],
        userId: 20
      })
    );
  });

  it.each([
    ["edit_message", { message_id: "m1", body: "novo" }],
    ["delete_message", { message_id: "m1" }],
    ["forward_message", { message_id: "m1", contact_id: 9 }]
  ])("%s returns ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED", async (tool, args) => {
    useTicket(ticket(), "official");
    jest.spyOn(Message, "findOne").mockResolvedValue({
      id: "m1",
      ticketId: 50,
      companyId: 2,
      fromMe: true
    } as any);
    const client = await connect(ctx("user"));
    const result = await call(client, tool, args);
    expect(errorCode(result)).toBe("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED");
    expect(MessageController.edit).not.toHaveBeenCalled();
    expect(MessageController.remove).not.toHaveBeenCalled();
    expect(MessageController.forward).not.toHaveBeenCalled();
  });

  it.each([
    ["list_schedules", {}],
    ["delete_schedule", { schedule_id: 3 }],
    [
      "preview_schedule",
      {
        kind: "ONCE",
        body: "Lembrete",
        audience_mode: "SELECTED",
        contact_ids: [9],
        send_at: "2027-01-10T10:00:00"
      }
    ]
  ])(
    "%s returns ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED on an official company",
    async (tool, args) => {
      jest.spyOn(Whatsapp, "count").mockResolvedValue(1 as any);
      const client = await connect(ctx("admin"));
      const result = await call(client, tool, args);
      expect(errorCode(result)).toBe("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED");
      expect(ScheduleController.index).not.toHaveBeenCalled();
      expect(ScheduleController.remove).not.toHaveBeenCalled();
    }
  );
});

describe("unofficial mode (Baileys)", () => {
  it("send_message uses the session sender without the Meta window check", async () => {
    useTicket(ticket(), "baileys");
    const client = await connect(ctx("user"));
    const result = await call(client, "send_message", {
      ticket_id: 50,
      body: "Oi"
    });
    expect(data(result)).toEqual({ sent: true, type: "text" });
    expect(GetTicketServiceWindowService).not.toHaveBeenCalled();
    expect(MessageController.store).toHaveBeenCalledTimes(1);
  });

  it("send_template_message is refused outside the official mode", async () => {
    useTicket(ticket(), "baileys");
    const client = await connect(ctx("user"));
    const result = await call(client, "send_template_message", {
      ticket_id: 50,
      template_name: "x"
    });
    expect(errorCode(result)).toBe("ERR_WAPP_OFFICIAL_MODE_ONLY");
    expect(SendTicketTemplateService).not.toHaveBeenCalled();
  });

  it("edit_message, delete_message and forward_message run on the unofficial connection", async () => {
    useTicket(ticket(), "baileys");
    jest.spyOn(Message, "findOne").mockResolvedValue({
      id: "m1",
      ticketId: 50,
      companyId: 2,
      fromMe: true
    } as any);
    const client = await connect(ctx("user"));
    expect(
      data(await call(client, "edit_message", { message_id: "m1", body: "x" }))
    ).toEqual({ updated: true });
    expect(
      data(await call(client, "delete_message", { message_id: "m1" }))
    ).toEqual({ deleted: true });
    expect(
      data(
        await call(client, "forward_message", {
          message_id: "m1",
          contact_id: 9
        })
      )
    ).toEqual({ forwarded: true });
    expect(MessageController.edit).toHaveBeenCalled();
    expect(MessageController.remove).toHaveBeenCalled();
    expect(MessageController.forward).toHaveBeenCalled();
  });

  it("applies the anti-ban send budget per key", async () => {
    useTicket(ticket(), "baileys");
    for (let i = 0; i < 20; i += 1) unofficialSendLimiter.hit("send:100");
    const client = await connect(ctx("user"));
    const result = await call(client, "send_message", {
      ticket_id: 50,
      body: "Oi"
    });
    expect(errorCode(result)).toBe("ERR_API_RATE_LIMIT");
    expect(MessageController.store).not.toHaveBeenCalled();
  });

  it("schedules: user lists only its own and cannot delete someone else's", async () => {
    const client = await connect(ctx("user"));
    const listed = data(await call(client, "list_schedules", { page: 2 }));
    expect(listed.query).toEqual({ userId: "20", pageNumber: "2" });

    jest
      .spyOn(Schedule, "findOne")
      .mockResolvedValue({ id: 3, userId: 99 } as any);
    const denied = await call(client, "delete_schedule", { schedule_id: 3 });
    expect(errorCode(denied)).toBe("ERR_NO_PERMISSION");
    expect(ScheduleController.remove).not.toHaveBeenCalled();

    jest
      .spyOn(Schedule, "findOne")
      .mockResolvedValue({ id: 3, userId: 20 } as any);
    expect(
      data(await call(client, "delete_schedule", { schedule_id: 3 }))
    ).toEqual({ deleted: "3" });
  });
});

describe("tenant isolation and ticketAccess", () => {
  it("a ticket of another company is never loaded", async () => {
    useTicket(ticket({ id: 77, companyId: 9 }), "baileys");
    const client = await connect(ctx("admin"));
    const result = await call(client, "get_ticket", { ticket_id: 77 });
    expect(errorCode(result)).toBe("ERR_NO_TICKET_FOUND");
    expect(Ticket.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 77, companyId: 2 } })
    );
    expect(ShowTicketService).not.toHaveBeenCalled();
  });

  it("a user key cannot read a ticket outside its queues", async () => {
    useTicket(ticket({ userId: 33, queueId: 8 }), "baileys");
    const client = await connect(ctx("user"));
    const result = await call(client, "get_ticket", { ticket_id: 50 });
    expect(errorCode(result)).toBe("ERR_NO_PERMISSION");
  });

  it("a user key cannot send in a ticket owned by someone else", async () => {
    useTicket(ticket({ userId: 33 }), "baileys");
    const client = await connect(ctx("user"));
    const result = await call(client, "send_message", {
      ticket_id: 50,
      body: "x"
    });
    expect(errorCode(result)).toBe("ERR_NO_PERMISSION");
    expect(MessageController.store).not.toHaveBeenCalled();
  });

  it("list_tickets intersects the requested queues with the user queues", async () => {
    (ListTicketsService as jest.Mock).mockResolvedValue({
      tickets: [ticket()],
      count: 1
    });
    const client = await connect(ctx("user"));
    data(await call(client, "list_tickets", { queue_ids: [3, 8] }));
    expect(ListTicketsService).toHaveBeenCalledWith(
      expect.objectContaining({ queueIds: [3], companyId: 2, userId: "20" })
    );
  });

  it("read_conversation applies ticketAccess for a user key", async () => {
    jest
      .spyOn(Ticket, "findAll")
      .mockResolvedValue([ticket({ userId: 33, queueId: 8 })] as any);
    const client = await connect(ctx("user"));
    const result = await call(client, "read_conversation", { ticket_id: 50 });
    expect(errorCode(result)).toBe("ERR_NO_PERMISSION");
    expect(readConversation).not.toHaveBeenCalled();
    expect(Ticket.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ companyId: 2 })
      })
    );
  });

  it("list_conversations drops tickets the user key cannot see", async () => {
    (listConversations as jest.Mock).mockResolvedValue({
      conversations: [{ ticketId: 50 }, { ticketId: 51 }],
      coverage: { returnedConversations: 2, nextCursor: null }
    });
    jest
      .spyOn(Ticket, "findAll")
      .mockResolvedValue([
        ticket({ id: 50 }),
        ticket({ id: 51, userId: 33, queueId: 8 })
      ] as any);
    const client = await connect(ctx("user"));
    const result = data(await call(client, "list_conversations", {}));
    expect(result.conversations).toEqual([{ ticketId: 50 }]);
    expect(result.coverage).toEqual(
      expect.objectContaining({
        returnedConversations: 1,
        skippedConversations: 1,
        accessFiltered: true
      })
    );
    expect((listConversations as jest.Mock).mock.calls[0][0]).toEqual(
      expect.objectContaining({ companyId: 2, userId: 20 })
    );
  });

  it("internal chat requires membership", async () => {
    jest
      .spyOn(Chat, "findOne")
      .mockResolvedValue({ id: 4, companyId: 2 } as any);
    jest.spyOn(ChatUser, "count").mockResolvedValue(0 as any);
    const client = await connect(ctx("user"));
    const result = await call(client, "read_chat", { chat_id: 4 });
    expect(errorCode(result)).toBe("ERR_FORBIDDEN");
  });

  it("a user key only deletes its own quick replies", async () => {
    (QuickMessageFindService as jest.Mock).mockResolvedValue([
      { id: 5, userId: 99, shortcode: "oi", message: "Olá" },
      { id: 6, userId: 20, shortcode: "tchau", message: "Até" }
    ]);
    const client = await connect(ctx("user"));
    const denied = await call(client, "delete_quick_message", {
      quick_message_id: 5
    });
    expect(errorCode(denied)).toBe("ERR_NO_PERMISSION");
    expect(QuickMessageDeleteService).not.toHaveBeenCalled();
    const ok = data(
      await call(client, "delete_quick_message", { quick_message_id: 6 })
    );
    expect(ok).toEqual(expect.objectContaining({ deleted: true, id: 6 }));
    expect(QuickMessageDeleteService).toHaveBeenCalledWith("6", 2);
  });
});

describe("sanitization", () => {
  const SECRETS = [
    "baileys-credentials",
    "meta-token",
    "fb-user-token",
    "$2a$08$hash",
    "s3cr3t-platform-key"
  ];
  const expectClean = (value: unknown) => {
    const text = JSON.stringify(value);
    SECRETS.forEach(secret => expect(text).not.toContain(secret));
    ["session", "passwordHash", "tokenMeta", "tokenVersion"].forEach(key =>
      expect(text).not.toContain(`"${key}"`)
    );
  };

  it("list_whatsapps never returns session or Meta tokens", async () => {
    (ListWhatsAppsService as jest.Mock).mockResolvedValue([
      {
        id: 4,
        name: "Principal",
        status: "CONNECTED",
        session: "baileys-credentials",
        tokenMeta: "meta-token",
        facebookUserToken: "fb-user-token",
        qrcode: "qr"
      }
    ]);
    const client = await connect(ctx("user"));
    const result = await call(client, "list_whatsapps");
    expect(data(result).whatsapps[0]).toEqual(
      expect.objectContaining({ id: 4, name: "Principal" })
    );
    expectClean(result);
  });

  it("get_company strips nested users, connections and secret settings", async () => {
    (ShowCompanyService as jest.Mock).mockResolvedValue({
      id: 3,
      name: "Cliente",
      users: [
        { id: 9, email: "a@b.co", passwordHash: "$2a$08$hash", tokenVersion: 2 }
      ],
      whatsapps: [{ id: 4, session: "baileys-credentials" }],
      settings: [
        { key: "_platformApiKey", value: "s3cr3t-platform-key" },
        { key: "userRating", value: "enabled" }
      ]
    });
    const client = await connect(ctx("superadmin"));
    const result = await call(client, "get_company", { company_id: 3 });
    const company = data(result);
    expect(company.users[0]).toEqual({ id: 9, email: "a@b.co" });
    expect(company.settings[1]).toEqual({
      key: "userRating",
      value: "enabled"
    });
    expectClean(result);
  });

  it("list_settings hides internal keys and masks secrets", async () => {
    jest.spyOn(Setting, "findAll").mockResolvedValue([
      { key: "openAiKey", value: "sk-live", updatedAt: null },
      { key: "userRating", value: "enabled", updatedAt: null }
    ] as any);
    const client = await connect(ctx("admin"));
    const result = data(await call(client, "list_settings"));
    expect(result.settings).toEqual([
      { key: "openAiKey", value: "********", updatedAt: null },
      { key: "userRating", value: "enabled", updatedAt: null }
    ]);
  });

  it("update_setting refuses internal _ keys", async () => {
    const client = await connect(ctx("admin"));
    const result = await call(client, "update_setting", {
      key: "_mcpEnabled",
      value: "true"
    });
    expect(errorCode(result)).toBe("ERR_NO_PERMISSION");
    expect(UpdateSettingService).not.toHaveBeenCalled();
  });

  it("update_user cannot set the super flag", async () => {
    const client = await connect(ctx("admin"));
    const result = await call(client, "update_user", {
      user_id: 30,
      super: true
    });
    expect(result.isError).toBe(true);
    expect(errorCode(result)).toContain("Unrecognized key");
    expect(UpdateUserService).not.toHaveBeenCalled();
  });

  it("get_espaco_whats_context reports role, modes and tools without secrets", async () => {
    (getTicketzContext as jest.Mock).mockResolvedValue({
      tenant: { id: 2, name: "Tenant" }
    });
    jest
      .spyOn(Company, "findByPk")
      .mockResolvedValue({ id: 2, whatsappMode: "meta" } as any);
    jest.spyOn(Whatsapp, "findAll").mockResolvedValue([
      {
        id: 4,
        name: "Oficial",
        status: "CONNECTED",
        apiMode: "official",
        channel: "whatsapp"
      }
    ] as any);
    const client = await connect(ctx("user"));
    const result = data(await call(client, "get_espaco_whats_context"));
    expect(result.apiKey).toEqual(
      expect.objectContaining({ id: 100, role: "user", effectiveRole: "user" })
    );
    expect(result.whatsappMode).toBe("meta");
    expect(result.connections).toEqual([
      expect.objectContaining({ id: 4, mode: "official" })
    ]);
    expect(result.tools).toHaveLength(35);
    expect(result.tools).not.toContain("list_companies");
  });
});

describe("superadmin: companies and plans", () => {
  it("create_company requires the initial admin password", async () => {
    const client = await connect(ctx("superadmin"));
    const missing = await call(client, "create_company", {
      name: "Nova",
      email: "dono@nova.co"
    });
    expect(missing.isError).toBe(true);
    expect(CreateCompanyService).not.toHaveBeenCalled();

    (CreateCompanyService as jest.Mock).mockResolvedValue({
      id: 9,
      name: "Nova"
    });
    const created = data(
      await call(client, "create_company", {
        name: "Nova",
        email: "dono@nova.co",
        password: "senhaForte1",
        whatsapp_mode: "meta"
      })
    );
    expect(created).toEqual({ id: 9, name: "Nova" });
    expect(CreateCompanyService).toHaveBeenCalledWith({
      name: "Nova",
      email: "dono@nova.co",
      password: "senhaForte1",
      whatsappMode: "meta"
    });
    const audits = JSON.stringify((McpAudit.create as jest.Mock).mock.calls);
    expect(audits).not.toContain("senhaForte1");
  });

  it("update_company can activate/deactivate but never the master company", async () => {
    (ShowCompanyService as jest.Mock).mockResolvedValue({ id: 3, name: "C" });
    (UpdateCompanyService as jest.Mock).mockResolvedValue({
      id: 3,
      status: false
    });
    const client = await connect(ctx("superadmin"));
    expect(
      errorCode(
        await call(client, "update_company", { company_id: 1, status: false })
      )
    ).toBe("ERR_PROTECTED_COMPANY");
    expect(UpdateCompanyService).not.toHaveBeenCalled();
    expect(
      data(
        await call(client, "update_company", { company_id: 3, status: false })
      )
    ).toEqual({ id: 3, status: false });
    expect(UpdateCompanyService).toHaveBeenCalledWith({ id: 3, status: false });
  });

  it("protects the configured MASTER_COMPANY_ID too", async () => {
    process.env.MASTER_COMPANY_ID = "7";
    const client = await connect(
      ctx("superadmin", { companyId: 7, userId: 70 })
    );
    owner = { id: 70, profile: "admin", super: true, companyId: 7 };
    keyRecord = { ...keyRecord, companyId: 7, userId: 70 };
    expect(
      errorCode(
        await call(client, "delete_company", {
          company_id: 7,
          confirm_name: "Master"
        })
      )
    ).toBe("ERR_PROTECTED_COMPANY");
    expect(
      errorCode(
        await call(client, "update_company", { company_id: 7, status: false })
      )
    ).toBe("ERR_PROTECTED_COMPANY");
    expect(DeleteCompanyService).not.toHaveBeenCalled();
  });

  it("delete_company requires a deactivated company and the exact name", async () => {
    const client = await connect(ctx("superadmin"));
    (ShowCompanyService as jest.Mock).mockResolvedValue({
      id: 3,
      name: "Cliente",
      status: true
    });
    expect(
      errorCode(
        await call(client, "delete_company", {
          company_id: 3,
          confirm_name: "Cliente"
        })
      )
    ).toBe("ERR_COMPANY_MUST_BE_INACTIVE");

    (ShowCompanyService as jest.Mock).mockResolvedValue({
      id: 3,
      name: "Cliente",
      status: false
    });
    expect(
      errorCode(
        await call(client, "delete_company", {
          company_id: 3,
          confirm_name: "cliente"
        })
      )
    ).toBe("ERR_CONFIRMATION_MISMATCH");
    expect(DeleteCompanyService).not.toHaveBeenCalled();

    expect(
      data(
        await call(client, "delete_company", {
          company_id: 3,
          confirm_name: "Cliente"
        })
      )
    ).toEqual({ deleted: true, id: 3 });
    expect(DeleteCompanyService).toHaveBeenCalledWith("3");
  });

  it("plans: create, and refuse deleting a plan in use", async () => {
    (CreatePlanService as jest.Mock).mockResolvedValue({ id: 5, name: "Pro" });
    const client = await connect(ctx("superadmin"));
    expect(
      data(await call(client, "create_plan", { name: "Pro", users: 5 }))
    ).toEqual({ id: 5, name: "Pro" });
    expect(CreatePlanService).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Pro", users: 5 })
    );

    (ShowPlanService as jest.Mock).mockResolvedValue({ id: 5 });
    jest.spyOn(Company, "count").mockResolvedValue(2 as any);
    expect(errorCode(await call(client, "delete_plan", { plan_id: 5 }))).toBe(
      "ERR_PLAN_IN_USE"
    );
    expect(DeletePlanService).not.toHaveBeenCalled();

    jest.spyOn(Company, "count").mockResolvedValue(0 as any);
    expect(data(await call(client, "delete_plan", { plan_id: 5 }))).toEqual({
      deleted: true,
      id: 5
    });
  });

  it("update_plan refuses unknown fields from the v1 schema", async () => {
    jest.spyOn(Plan, "count").mockResolvedValue(1 as any);
    const client = await connect(ctx("superadmin"));
    const result = await call(client, "update_plan", {
      plan_id: 5,
      companyId: 3
    });
    expect(result.isError).toBe(true);
  });
});

describe("server-side revalidation before every tool", () => {
  it("a key revoked after the connection was built stops executing", async () => {
    (ListWhatsAppsService as jest.Mock).mockResolvedValue([]);
    const client = await connect(ctx("admin"));
    keyRecord.revokedAt = new Date();
    const result = await call(client, "list_whatsapps");
    expect(errorCode(result)).toBe("ERR_API_KEY_REVOKED");
    expect(ListWhatsAppsService).not.toHaveBeenCalled();
  });

  it("an owner demoted after the connection was built fails closed", async () => {
    (ListWhatsAppsService as jest.Mock).mockResolvedValue([]);
    const client = await connect(ctx("admin"));
    owner.profile = "user";
    const result = await call(client, "list_whatsapps");
    expect(errorCode(result)).toBe("ERR_API_KEY_ROLE_REVOKED");
    expect(ListWhatsAppsService).not.toHaveBeenCalled();
  });

  it("a super owner that lost the flag cannot run platform tools", async () => {
    const client = await connect(ctx("superadmin"));
    owner.super = false;
    const result = await call(client, "list_plans");
    expect(errorCode(result)).toBe("ERR_API_KEY_ROLE_REVOKED");
  });

  it("a key moved to another company is rejected", async () => {
    const client = await connect(ctx("admin"));
    keyRecord.companyId = 9;
    const result = await call(client, "list_queues");
    expect(errorCode(result)).toBe("ERR_API_KEY_INVALID");
  });
});
