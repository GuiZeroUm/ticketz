import { z } from "zod";
import AppError from "../../errors/AppError";
import ApiKey, { ApiKeyRole } from "../../models/ApiKey";
import Company from "../../models/Company";
import Whatsapp from "../../models/Whatsapp";
import isCompliant from "../../middleware/isCompliant";
import { scopeAllowed } from "../../middleware/apiKeyAuth";
import User from "../../models/User";
import {
  ROLE_RANK,
  currentUserRole,
  roleAtLeast
} from "../ApiKeyServices/roles";
import { unofficialScheduleLimiter } from "../ApiKeyServices/rateLimiter";
import * as Me from "../../controllers/ExternalApiV1/MeController";
import * as Tickets from "../../controllers/ExternalApiV1/TicketsController";
import * as Messages from "../../controllers/ExternalApiV1/MessagesController";
import * as Chats from "../../controllers/ExternalApiV1/ChatsController";
import * as Contacts from "../../controllers/ExternalApiV1/ContactsController";
import * as Schedules from "../../controllers/ExternalApiV1/SchedulesController";
import * as Queues from "../../controllers/ExternalApiV1/QueuesController";
import * as Catalog from "../../controllers/ExternalApiV1/CatalogController";
import * as Whatsapps from "../../controllers/ExternalApiV1/WhatsappsController";
import * as Users from "../../controllers/ExternalApiV1/UsersController";
import * as Settings from "../../controllers/ExternalApiV1/SettingsController";
import * as Admin from "../../controllers/ExternalApiV1/AdminController";
import { McpApiKeyContext, actorOfMcp, legacyAuthOf } from "./McpAuth";
import { callV1, V1Call } from "./v1Dispatcher";
import {
  assertTicketVisible,
  needsTicketGuard,
  visibleTicketIds
} from "./apiKeyTicketGuard";
import {
  getAttendantMetrics,
  getConversationStats,
  getTicketzContext,
  listContacts,
  listConversations,
  readConversation,
  readConversations
} from "./McpDataService";
import {
  createQuickMessage,
  deleteQuickMessage,
  listQuickMessages,
  updateQuickMessage
} from "./McpQuickMessageService";
import {
  ConfirmedScheduleToolInput,
  PreviewScheduleToolInput,
  UpdateScheduleToolInput,
  createSchedule,
  previewSchedule,
  updateSchedule
} from "./McpScheduleService";
import {
  LEGACY_TOOLS,
  destructiveAnnotations,
  readOnlyAnnotations,
  sendAnnotations,
  writeAnnotations
} from "./toolSchemas";

// Catalogo das tools MCP para conexoes autenticadas por chave de API
// (Bearer ewk_...). Fonte unica para tools/list (filtro por papel e escopo),
// para a checagem previa do controller e para a revalidacao no handler.
//
// - minRole: papel efetivo minimo (`user` < `admin` < `superadmin`).
// - scope: mesmo escopo da rota REST v1 equivalente; so restringe quando a
//   chave tem `scopes` definidos.
// - mode: transporte de WhatsApp em que a tool funciona. Tools fora do modo
//   continuam listadas e respondem com o codigo de erro padronizado.
// - companyTarget: unica familia de tools que aceita `company_id` explicito
//   (exclusivo do superadmin). Nas demais, a empresa vem sempre da chave.

export type ToolMode = "both" | "official" | "unofficial";

export type ToolResult = Record<string, unknown>;

export interface ApiKeyTool {
  name: string;
  title: string;
  description: string;
  minRole: ApiKeyRole;
  scope?: string;
  mode: ToolMode;
  companyTarget?: boolean;
  inputSchema: Record<string, z.ZodTypeAny>;
  annotations: Record<string, boolean>;
  handler: (
    auth: McpApiKeyContext,
    input: Record<string, unknown>
  ) => Promise<ToolResult>;
}

// ---------------------------------------------------------------- helpers

const id = () => z.number().int().positive();
const page = () => z.number().int().min(1).max(10000).optional();
const search = () => z.string().min(1).max(120).optional();
const messageId = () => z.union([z.string().min(1).max(200), id()]);

// Remove undefined: os schemas Yup `.strict()` da v1 tratam chave presente
// com valor undefined como campo enviado.
const compact = (source: Record<string, unknown>): Record<string, unknown> => {
  const result: Record<string, unknown> = {};
  Object.entries(source).forEach(([key, value]) => {
    if (value !== undefined) result[key] = value;
  });
  return result;
};

const asResult = (body: unknown): ToolResult => {
  if (body && typeof body === "object" && !Array.isArray(body)) {
    return body as ToolResult;
  }
  return { data: body ?? null };
};

const v1 = async (
  auth: McpApiKeyContext,
  handler: Parameters<typeof callV1>[1],
  call: V1Call = {}
): Promise<ToolResult> => asResult((await callV1(auth, handler, call)).body);

const str = (value: unknown): string | undefined =>
  value === undefined || value === null ? undefined : String(value);

const idList = (value: unknown): string | undefined =>
  Array.isArray(value) && value.length ? value.join(",") : undefined;

const compliant = { middlewares: [isCompliant] };

// Agendamento so existe no modo nao oficial (mesma regra da v1).
const assertSchedulesAvailable = async (
  auth: McpApiKeyContext
): Promise<void> => {
  await Schedules.assertUnofficialCompany(auth.companyId);
};

const assertScheduleCadence = (auth: McpApiKeyContext): void => {
  const result = unofficialScheduleLimiter.hit(`schedule:${auth.apiKeyId}`);
  if (!result.allowed) throw new AppError("ERR_API_RATE_LIMIT", 429);
};

const companyMode = async (
  companyId: number
): Promise<{ whatsappMode: string | null; connections: unknown[] }> => {
  const [company, connections] = await Promise.all([
    Company.findByPk(companyId, { attributes: ["id", "whatsappMode"] }),
    Whatsapp.findAll({
      where: { companyId },
      attributes: ["id", "name", "status", "apiMode", "channel"]
    })
  ]);
  return {
    whatsappMode: company?.whatsappMode ?? null,
    connections: connections.map(item => ({
      id: item.id,
      name: item.name,
      status: item.status,
      mode: item.apiMode === "official" ? "official" : "unofficial",
      channel: item.channel
    }))
  };
};

// ------------------------------------------------------------- catalogo

const legacy = (
  name: string
): Pick<
  ApiKeyTool,
  "title" | "description" | "inputSchema" | "annotations"
> => {
  const definition = LEGACY_TOOLS[name];
  if (!definition) throw new Error(`Unknown legacy tool ${name}`);
  return { ...definition };
};

const MODE_NOTE: Record<ToolMode, string> = {
  both: "",
  official:
    " Official (Meta Cloud API) connections only; other connections return ERR_WAPP_OFFICIAL_MODE_ONLY.",
  unofficial:
    " Unofficial connections only; official (Meta) connections return ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
};

const tools: ApiKeyTool[] = [
  // ------------------------------------------------------------ contexto
  {
    name: "get_espaco_whats_context",
    ...legacy("get_espaco_whats_context"),
    description:
      "Get tenant context, stable IDs, limits, the connected API key role, the WhatsApp mode of each connection, and the tools available to this key. Call it before querying data.",
    minRole: "user",
    mode: "both",
    handler: async auth => {
      const available = listToolsFor(auth).map(tool => tool.name);
      const [context, mode] = await Promise.all([
        getTicketzContext(legacyAuthOf(auth)),
        companyMode(auth.companyId)
      ]);
      return {
        ...context,
        apiKey: {
          id: auth.apiKeyId,
          name: auth.apiKeyName,
          role: auth.keyRole,
          effectiveRole: auth.effectiveRole,
          scopes: auth.scopes,
          allowedWhatsappIds: auth.allowedWhatsappIds
        },
        whatsappMode: mode.whatsappMode,
        connections: mode.connections,
        tools: available
      };
    }
  },
  {
    name: "get_me",
    title: "Get connected identity",
    description:
      "Return the user, API key (id, name, role, scopes; never the token) and company this connection acts as.",
    minRole: "user",
    mode: "both",
    inputSchema: {},
    annotations: readOnlyAnnotations,
    handler: auth => v1(auth, Me.show)
  },

  // ------------------------------------------------------------ tickets
  {
    name: "list_tickets",
    title: "List tickets",
    description:
      "List tickets (atendimentos) visible to this key. A `user` key only sees tickets of its own queues and its own tickets. Paginate with updated_before set to the oldest updatedAt returned.",
    minRole: "user",
    scope: "tickets:read",
    mode: "both",
    inputSchema: {
      status: z.enum(["open", "pending", "closed"]).optional(),
      queue_ids: z.array(id()).max(50).optional(),
      search: search(),
      contact_id: id().optional(),
      tag_ids: z.array(id()).max(50).optional(),
      user_ids: z.array(id()).max(50).optional(),
      show_all: z.boolean().optional(),
      unread_only: z.boolean().optional(),
      updated_before: z.string().max(40).optional()
    },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Tickets.index, {
        ...compliant,
        query: compact({
          status: input.status,
          queueIds: idList(input.queue_ids),
          searchParam: input.search,
          isSearch: input.search ? "true" : undefined,
          contactId: str(input.contact_id),
          tags: idList(input.tag_ids),
          users: idList(input.user_ids),
          showAll: input.show_all ? "true" : undefined,
          withUnreadMessages: input.unread_only ? "true" : undefined,
          nextUpdatedAt: input.updated_before
        })
      })
  },
  {
    name: "get_ticket",
    title: "Get ticket",
    description: "Get one ticket with contact, queue, user and tags.",
    minRole: "user",
    scope: "tickets:read",
    mode: "both",
    inputSchema: { ticket_id: id() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Tickets.show, {
        ...compliant,
        params: { id: String(input.ticket_id) }
      })
  },
  {
    name: "create_ticket",
    title: "Create ticket",
    description:
      "Open a ticket for an existing contact (get contact_id from list_contacts). Optionally choose the queue and the WhatsApp connection.",
    minRole: "user",
    scope: "tickets:write",
    mode: "both",
    inputSchema: {
      contact_id: id(),
      queue_id: id().optional(),
      whatsapp_id: id().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Tickets.store, {
        ...compliant,
        body: compact({
          contactId: input.contact_id,
          queueId: input.queue_id,
          whatsappId: input.whatsapp_id
        })
      })
  },
  {
    name: "update_ticket",
    title: "Update ticket",
    description:
      "Accept (status open), transfer (queue_id and/or user_id), close (status closed) or reopen (status open) a ticket. A `user` key can only accept pending tickets of its queues for itself and act on its own tickets.",
    minRole: "user",
    scope: "tickets:write",
    mode: "both",
    inputSchema: {
      ticket_id: id(),
      status: z.enum(["open", "pending", "closed"]).optional(),
      queue_id: id().nullable().optional(),
      user_id: id().nullable().optional(),
      just_close: z.boolean().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Tickets.update, {
        ...compliant,
        params: { id: String(input.ticket_id) },
        body: compact({
          status: input.status,
          queueId: input.queue_id,
          userId: input.user_id,
          justClose: input.just_close
        })
      })
  },
  {
    name: "delete_ticket",
    title: "Delete ticket",
    description: "Permanently delete a ticket and its messages.",
    minRole: "admin",
    scope: "tickets:delete",
    mode: "both",
    inputSchema: { ticket_id: id() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Tickets.remove, {
        ...compliant,
        params: { id: String(input.ticket_id) }
      })
  },

  // --------------------------------------------- conversas (originais)
  {
    name: "list_conversations",
    ...legacy("list_conversations"),
    minRole: "user",
    scope: "tickets:read",
    mode: "both",
    handler: async (auth, input) => {
      const result = (await listConversations(
        legacyAuthOf(auth),
        input as Parameters<typeof listConversations>[1]
      )) as ToolResult & {
        conversations: Array<{ ticketId: number }>;
        coverage: Record<string, unknown>;
      };
      if (!needsTicketGuard(auth)) return result;
      const visible = await visibleTicketIds(
        auth,
        result.conversations.map(item => item.ticketId)
      );
      const conversations = result.conversations.filter(item =>
        visible.has(Number(item.ticketId))
      );
      return {
        ...result,
        conversations,
        coverage: {
          ...result.coverage,
          returnedConversations: conversations.length,
          skippedConversations:
            result.conversations.length - conversations.length,
          accessFiltered: true
        }
      };
    }
  },
  {
    name: "read_conversation",
    ...legacy("read_conversation"),
    minRole: "user",
    scope: "messages:read",
    mode: "both",
    handler: async (auth, input) => {
      if (needsTicketGuard(auth)) {
        await assertTicketVisible(auth, Number(input.ticket_id));
      }
      return readConversation(
        legacyAuthOf(auth),
        input as { ticket_id: number; cursor?: string; limit?: number }
      );
    }
  },
  {
    name: "read_conversations",
    ...legacy("read_conversations"),
    minRole: "user",
    scope: "messages:read",
    mode: "both",
    handler: async (auth, input) => {
      const requested = (input.ticketIds as number[]) || [];
      let allowed = requested;
      if (needsTicketGuard(auth)) {
        const visible = await visibleTicketIds(auth, requested);
        allowed = requested.filter(ticketId => visible.has(Number(ticketId)));
      }
      const forbidden = requested.filter(
        ticketId => !allowed.includes(ticketId)
      );
      if (!allowed.length) throw new AppError("ERR_NO_PERMISSION", 403);
      const result = await readConversations(legacyAuthOf(auth), allowed);
      return forbidden.length
        ? { ...result, forbiddenTicketIds: forbidden }
        : result;
    }
  },

  // ----------------------------------------------------------- mensagens
  {
    name: "list_ticket_messages",
    title: "List ticket messages",
    description:
      "List the messages of a ticket, newest page first. Pass next_id from the previous page to continue.",
    minRole: "user",
    scope: "messages:read",
    mode: "both",
    inputSchema: { ticket_id: id(), next_id: z.string().max(200).optional() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Messages.index, {
        ...compliant,
        params: { id: String(input.ticket_id) },
        query: compact({ nextId: input.next_id })
      })
  },
  {
    name: "send_message",
    title: "Send message",
    description:
      "Send a text message to the customer of a ticket. A `user` key can only send in its own open ticket. Official (Meta) connections require the 24-hour customer service window (ERR_META_WINDOW_CLOSED otherwise; use send_template_message). With `options` (official only) the text is sent as an interactive menu. Unofficial connections apply anti-ban limits (ERR_API_RATE_LIMIT).",
    minRole: "user",
    scope: "messages:send",
    mode: "both",
    inputSchema: {
      ticket_id: id(),
      body: z.string().min(1).max(4096),
      quoted_message_id: z.string().max(200).optional(),
      options: z
        .array(
          z.object({
            id: z.string().min(1).max(200),
            title: z.string().min(1).max(24)
          })
        )
        .min(1)
        .max(10)
        .optional()
    },
    annotations: sendAnnotations,
    handler: (auth, input) =>
      v1(auth, Messages.store, {
        ...compliant,
        params: { id: String(input.ticket_id) },
        body: input.options
          ? {
              type: "interactive",
              interactive: { body: input.body, options: input.options }
            }
          : compact({
              type: "text",
              body: input.body,
              quotedMsgId: input.quoted_message_id
            })
      })
  },
  {
    name: "send_template_message",
    title: "Send template message",
    description: `Send a Meta-approved template to the customer of a ticket (works outside the 24-hour window).${MODE_NOTE.official}`,
    minRole: "user",
    scope: "messages:send",
    mode: "official",
    inputSchema: {
      ticket_id: id(),
      template_name: z.string().min(1).max(512),
      language: z.string().min(2).max(15).optional(),
      parameters: z.array(z.string().max(1024)).max(20).optional()
    },
    annotations: sendAnnotations,
    handler: (auth, input) =>
      v1(auth, Messages.store, {
        ...compliant,
        params: { id: String(input.ticket_id) },
        body: {
          type: "template",
          template: compact({
            name: input.template_name,
            language: input.language,
            parameters: input.parameters
          })
        }
      })
  },
  {
    name: "edit_message",
    title: "Edit message",
    description: `Edit the text of a message sent by the company.${MODE_NOTE.unofficial}`,
    minRole: "user",
    scope: "messages:send",
    mode: "unofficial",
    inputSchema: { message_id: messageId(), body: z.string().min(1).max(4096) },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Messages.update, {
        ...compliant,
        params: { id: String(input.message_id) },
        body: { body: input.body }
      })
  },
  {
    name: "delete_message",
    title: "Delete message",
    description: `Delete a message for everyone.${MODE_NOTE.unofficial}`,
    minRole: "user",
    scope: "messages:send",
    mode: "unofficial",
    inputSchema: { message_id: messageId() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Messages.remove, {
        ...compliant,
        params: { id: String(input.message_id) }
      })
  },
  {
    name: "forward_message",
    title: "Forward message",
    description: `Forward a message to another contact.${MODE_NOTE.unofficial}`,
    minRole: "user",
    scope: "messages:send",
    mode: "unofficial",
    inputSchema: {
      message_id: messageId(),
      contact_id: id(),
      queue_id: id().optional()
    },
    annotations: sendAnnotations,
    handler: (auth, input) =>
      v1(auth, Messages.forward, {
        ...compliant,
        params: { id: String(input.message_id) },
        body: compact({ contactId: input.contact_id, queueId: input.queue_id })
      })
  },

  // -------------------------------------------------------- chat interno
  {
    name: "list_chats",
    title: "List internal chats",
    description:
      "List internal team chats the connected user belongs to. With include_colleagues true also returns the colleagues that can be added to a chat.",
    minRole: "user",
    scope: "chats:read",
    mode: "both",
    inputSchema: {
      search: search(),
      page: page(),
      include_colleagues: z.boolean().optional()
    },
    annotations: readOnlyAnnotations,
    handler: async (auth, input) => {
      const chats = await v1(auth, Chats.index, {
        query: compact({
          searchParam: input.search,
          pageNumber: str(input.page)
        })
      });
      if (!input.include_colleagues) return chats;
      const colleagues = await v1(auth, Chats.contacts);
      return { ...chats, colleagues: colleagues.contacts };
    }
  },
  {
    name: "read_chat",
    title: "Read internal chat",
    description: "Read messages of an internal chat the user is a member of.",
    minRole: "user",
    scope: "chats:read",
    mode: "both",
    inputSchema: { chat_id: id(), page: page() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Chats.messages, {
        params: { id: String(input.chat_id) },
        query: compact({ pageNumber: str(input.page) })
      })
  },
  {
    name: "create_chat",
    title: "Create internal chat",
    description:
      "Create an internal chat with colleagues of the same company (get ids from list_chats with include_colleagues).",
    minRole: "user",
    scope: "chats:write",
    mode: "both",
    inputSchema: {
      title: z.string().min(1).max(255),
      user_ids: z.array(id()).min(1).max(100)
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Chats.store, {
        body: { title: input.title, users: input.user_ids }
      })
  },
  {
    name: "send_chat_message",
    title: "Send internal chat message",
    description: "Send a message in an internal chat the user is a member of.",
    minRole: "user",
    scope: "chats:write",
    mode: "both",
    inputSchema: { chat_id: id(), message: z.string().min(1).max(4096) },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Chats.storeMessage, {
        params: { id: String(input.chat_id) },
        body: { message: input.message }
      })
  },

  // ------------------------------------------------------------ contatos
  {
    name: "list_contacts",
    ...legacy("list_contacts"),
    minRole: "user",
    scope: "contacts:read",
    mode: "both",
    handler: (auth, input) =>
      listContacts(
        legacyAuthOf(auth),
        input as Parameters<typeof listContacts>[1]
      )
  },
  {
    name: "get_contact",
    title: "Get contact",
    description: "Get one contact with custom fields and tags.",
    minRole: "user",
    scope: "contacts:read",
    mode: "both",
    inputSchema: { contact_id: id() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Contacts.show, { params: { id: String(input.contact_id) } })
  },
  {
    name: "create_contact",
    title: "Create contact",
    description:
      "Create a WhatsApp contact. number must include country and area code, digits only.",
    minRole: "user",
    scope: "contacts:write",
    mode: "both",
    inputSchema: {
      name: z.string().min(1).max(255),
      number: z.string().min(8).max(30),
      email: z.string().max(255).optional(),
      language: z.string().max(20).optional(),
      nickname: z.string().max(255).optional(),
      birthday_day: z.number().int().min(1).max(31).optional(),
      birthday_month: z.number().int().min(1).max(12).optional(),
      disable_bot: z.boolean().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Contacts.store, {
        body: compact({
          name: input.name,
          number: input.number,
          email: input.email,
          language: input.language,
          nickname: input.nickname,
          birthdayDay: input.birthday_day,
          birthdayMonth: input.birthday_month,
          disableBot: input.disable_bot
        })
      })
  },
  {
    name: "update_contact",
    title: "Update contact",
    description: "Update a contact. Send only the fields that change.",
    minRole: "user",
    scope: "contacts:write",
    mode: "both",
    inputSchema: {
      contact_id: id(),
      name: z.string().min(1).max(255).optional(),
      number: z.string().min(8).max(30).optional(),
      email: z.string().max(255).optional(),
      language: z.string().max(20).optional(),
      nickname: z.string().max(255).optional(),
      birthday_day: z.number().int().min(1).max(31).nullable().optional(),
      birthday_month: z.number().int().min(1).max(12).nullable().optional(),
      disable_bot: z.boolean().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Contacts.update, {
        params: { id: String(input.contact_id) },
        body: compact({
          name: input.name,
          number: input.number,
          email: input.email,
          language: input.language,
          nickname: input.nickname,
          birthdayDay: input.birthday_day,
          birthdayMonth: input.birthday_month,
          disableBot: input.disable_bot
        })
      })
  },
  {
    name: "delete_contact",
    title: "Delete contact",
    description: "Permanently delete a contact.",
    minRole: "admin",
    scope: "contacts:delete",
    mode: "both",
    inputSchema: { contact_id: id() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Contacts.remove, { params: { id: String(input.contact_id) } })
  },

  // -------------------------------------------------------- agendamentos
  {
    name: "list_schedules",
    title: "List schedules",
    description: `List scheduled messages. A \`user\` key only sees its own schedules.${MODE_NOTE.unofficial}`,
    minRole: "user",
    scope: "schedules:read",
    mode: "unofficial",
    inputSchema: {
      search: search(),
      contact_id: id().optional(),
      kind: z.enum(["ONCE", "BIRTHDAY", "COMMEMORATIVE"]).optional(),
      status: z.string().max(40).optional(),
      period_from: z.string().max(40).optional(),
      period_to: z.string().max(40).optional(),
      page: page()
    },
    annotations: readOnlyAnnotations,
    handler: async (auth, input) => {
      await assertSchedulesAvailable(auth);
      return v1(auth, Schedules.index, {
        query: compact({
          searchParam: input.search,
          contactId: str(input.contact_id),
          kind: input.kind,
          status: input.status,
          periodFrom: input.period_from,
          periodTo: input.period_to,
          pageNumber: str(input.page)
        })
      });
    }
  },
  {
    name: "preview_schedule",
    ...legacy("preview_schedule"),
    description: `${LEGACY_TOOLS.preview_schedule.description}${MODE_NOTE.unofficial}`,
    minRole: "user",
    scope: "schedules:read",
    mode: "unofficial",
    handler: async (auth, input) => {
      await assertSchedulesAvailable(auth);
      if (input.schedule_id !== undefined) {
        await Schedules.assertScheduleAccess(
          actorOfMcp(auth),
          input.schedule_id
        );
      }
      return previewSchedule(
        legacyAuthOf(auth),
        input as PreviewScheduleToolInput
      );
    }
  },
  {
    name: "create_schedule",
    ...legacy("create_schedule"),
    description: `${LEGACY_TOOLS.create_schedule.description}${MODE_NOTE.unofficial}`,
    minRole: "user",
    scope: "schedules:write",
    mode: "unofficial",
    handler: async (auth, input) => {
      await assertSchedulesAvailable(auth);
      assertScheduleCadence(auth);
      return createSchedule(
        legacyAuthOf(auth),
        input as ConfirmedScheduleToolInput
      );
    }
  },
  {
    name: "update_schedule",
    ...legacy("update_schedule"),
    description: `${LEGACY_TOOLS.update_schedule.description}${MODE_NOTE.unofficial}`,
    minRole: "user",
    scope: "schedules:write",
    mode: "unofficial",
    handler: async (auth, input) => {
      await assertSchedulesAvailable(auth);
      await Schedules.assertScheduleAccess(actorOfMcp(auth), input.schedule_id);
      assertScheduleCadence(auth);
      return updateSchedule(
        legacyAuthOf(auth),
        input as UpdateScheduleToolInput
      );
    }
  },
  {
    name: "delete_schedule",
    title: "Delete schedule",
    description: `Cancel and delete a schedule. A \`user\` key can only delete its own schedules.${MODE_NOTE.unofficial}`,
    minRole: "user",
    scope: "schedules:write",
    mode: "unofficial",
    inputSchema: { schedule_id: id() },
    annotations: destructiveAnnotations,
    handler: async (auth, input) => {
      await assertSchedulesAvailable(auth);
      return v1(auth, Schedules.remove, {
        params: { id: String(input.schedule_id) }
      });
    }
  },

  // ------------------------------------------------------ filas e fluxos
  {
    name: "list_queues",
    title: "List queues",
    description: "List the company queues (filas).",
    minRole: "user",
    scope: "queues:read",
    mode: "both",
    inputSchema: {},
    annotations: readOnlyAnnotations,
    handler: auth => v1(auth, Queues.index)
  },
  {
    name: "create_queue",
    title: "Create queue",
    description: "Create a queue.",
    minRole: "admin",
    scope: "queues:write",
    mode: "both",
    inputSchema: {
      name: z.string().min(1).max(255),
      color: z.string().min(1).max(30),
      greeting_message: z.string().max(10000).optional(),
      out_of_hours_message: z.string().max(10000).optional(),
      schedules: z.array(z.record(z.any())).max(14).optional(),
      whatsapp_ids: z.array(id()).max(50).optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Queues.store, {
        body: compact({
          name: input.name,
          color: input.color,
          greetingMessage: input.greeting_message,
          outOfHoursMessage: input.out_of_hours_message,
          schedules: input.schedules,
          whatsappIds: input.whatsapp_ids
        })
      })
  },
  {
    name: "update_queue",
    title: "Update queue",
    description: "Update a queue. Send only the fields that change.",
    minRole: "admin",
    scope: "queues:write",
    mode: "both",
    inputSchema: {
      queue_id: id(),
      name: z.string().min(1).max(255).optional(),
      color: z.string().min(1).max(30).optional(),
      greeting_message: z.string().max(10000).optional(),
      out_of_hours_message: z.string().max(10000).optional(),
      schedules: z.array(z.record(z.any())).max(14).optional(),
      whatsapp_ids: z.array(id()).max(50).optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Queues.update, {
        params: { id: String(input.queue_id) },
        body: compact({
          name: input.name,
          color: input.color,
          greetingMessage: input.greeting_message,
          outOfHoursMessage: input.out_of_hours_message,
          schedules: input.schedules,
          whatsappIds: input.whatsapp_ids
        })
      })
  },
  {
    name: "delete_queue",
    title: "Delete queue",
    description: "Delete a queue.",
    minRole: "admin",
    scope: "queues:write",
    mode: "both",
    inputSchema: { queue_id: id() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Queues.remove, { params: { id: String(input.queue_id) } })
  },
  {
    name: "list_queue_options",
    title: "List queue options",
    description:
      "List the chatbot menu options of a queue. Pass parent_id to list the children of an option.",
    minRole: "admin",
    scope: "queues:read",
    mode: "both",
    inputSchema: { queue_id: id(), parent_id: id().optional() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Queues.options, {
        params: { id: String(input.queue_id) },
        query: compact({ parentId: str(input.parent_id) })
      })
  },
  {
    name: "save_queue_option",
    title: "Save queue option",
    description:
      "Create a chatbot menu option in a queue, or update one when option_id is given.",
    minRole: "admin",
    scope: "flows:write",
    mode: "both",
    inputSchema: {
      queue_id: id(),
      option_id: id().optional(),
      title: z.string().min(1).max(255).optional(),
      message: z.string().max(10000).optional(),
      parent_id: id().nullable().optional(),
      forward_queue_id: id().nullable().optional(),
      exit_chatbot: z.boolean().optional(),
      is_active: z.boolean().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) => {
      const body = compact({
        title: input.title,
        message: input.message,
        parentId: input.parent_id,
        forwardQueueId: input.forward_queue_id,
        exitChatbot: input.exit_chatbot,
        isActive: input.is_active
      });
      return input.option_id
        ? v1(auth, Queues.updateOption, {
            params: {
              id: String(input.queue_id),
              optionId: String(input.option_id)
            },
            body
          })
        : v1(auth, Queues.storeOption, {
            params: { id: String(input.queue_id) },
            body
          });
    }
  },
  {
    name: "delete_queue_option",
    title: "Delete queue option",
    description: "Delete a chatbot menu option of a queue.",
    minRole: "admin",
    scope: "flows:write",
    mode: "both",
    inputSchema: { queue_id: id(), option_id: id() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Queues.removeOption, {
        params: {
          id: String(input.queue_id),
          optionId: String(input.option_id)
        }
      })
  },
  {
    name: "get_queue_flow",
    title: "Get queue flow",
    description: "Read the visual flow (fluxo) of a queue.",
    minRole: "admin",
    scope: "queues:read",
    mode: "both",
    inputSchema: { queue_id: id() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Queues.flow, { params: { id: String(input.queue_id) } })
  },
  {
    name: "update_queue_flow",
    title: "Update queue flow",
    description:
      "Publish the visual flow of a queue. `flow` uses the same structure returned by get_queue_flow.",
    minRole: "admin",
    scope: "flows:write",
    mode: "both",
    inputSchema: { queue_id: id(), flow: z.record(z.any()) },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Queues.updateFlow, {
        params: { id: String(input.queue_id) },
        body: input.flow
      })
  },

  // ------------------------------------------------------------- tags
  {
    name: "list_tags",
    title: "List tags",
    description: "List the company tags (etiquetas).",
    minRole: "user",
    scope: "tags:read",
    mode: "both",
    inputSchema: { search: search(), page: page() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Catalog.listTags, {
        query: compact({
          searchParam: input.search,
          pageNumber: str(input.page)
        })
      })
  },
  {
    name: "create_tag",
    title: "Create tag",
    description: "Create a tag. kanban 1 shows it as a Kanban column.",
    minRole: "admin",
    scope: "tags:write",
    mode: "both",
    inputSchema: {
      name: z.string().min(1).max(255),
      color: z.string().min(1).max(30),
      kanban: z.number().int().min(0).max(1).optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Catalog.storeTag, {
        body: compact({
          name: input.name,
          color: input.color,
          kanban: input.kanban
        })
      })
  },
  {
    name: "update_tag",
    title: "Update tag",
    description: "Update a tag. Send only the fields that change.",
    minRole: "admin",
    scope: "tags:write",
    mode: "both",
    inputSchema: {
      tag_id: id(),
      name: z.string().min(1).max(255).optional(),
      color: z.string().min(1).max(30).optional(),
      kanban: z.number().int().min(0).max(1).optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Catalog.updateTag, {
        params: { id: String(input.tag_id) },
        body: compact({
          name: input.name,
          color: input.color,
          kanban: input.kanban
        })
      })
  },
  {
    name: "delete_tag",
    title: "Delete tag",
    description: "Delete a tag.",
    minRole: "admin",
    scope: "tags:write",
    mode: "both",
    inputSchema: { tag_id: id() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Catalog.removeTag, { params: { id: String(input.tag_id) } })
  },

  // -------------------------------------------------- mensagens rapidas
  {
    name: "list_quick_messages",
    ...legacy("list_quick_messages"),
    minRole: "user",
    scope: "quick_messages:read",
    mode: "both",
    handler: auth => listQuickMessages(legacyAuthOf(auth))
  },
  {
    name: "create_quick_message",
    ...legacy("create_quick_message"),
    minRole: "user",
    scope: "quick_messages:write",
    mode: "both",
    handler: (auth, input) =>
      createQuickMessage(
        legacyAuthOf(auth),
        input as { shortcode: string; message: string }
      )
  },
  {
    name: "update_quick_message",
    ...legacy("update_quick_message"),
    minRole: "user",
    scope: "quick_messages:write",
    mode: "both",
    handler: (auth, input) =>
      updateQuickMessage(
        legacyAuthOf(auth),
        input as {
          quick_message_id: number;
          shortcode?: string;
          message?: string;
        },
        { ownOnly: auth.effectiveRole === "user" }
      )
  },
  {
    name: "delete_quick_message",
    title: "Delete a quick reply",
    description:
      "Delete a quick reply. A `user` key can only delete its own quick replies. Confirm with the user first.",
    minRole: "user",
    scope: "quick_messages:write",
    mode: "both",
    inputSchema: { quick_message_id: id() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      deleteQuickMessage(
        legacyAuthOf(auth),
        { quick_message_id: Number(input.quick_message_id) },
        { ownOnly: auth.effectiveRole === "user" }
      )
  },

  // ------------------------------------------------------------ conexoes
  {
    name: "list_whatsapps",
    title: "List WhatsApp connections",
    description:
      "List the WhatsApp connections and their status. Session data, QR codes and Meta tokens are never returned.",
    minRole: "user",
    scope: "whatsapps:read",
    mode: "both",
    inputSchema: {},
    annotations: readOnlyAnnotations,
    handler: auth => v1(auth, Whatsapps.index)
  },
  {
    name: "get_whatsapp",
    title: "Get WhatsApp connection",
    description:
      "Get one WhatsApp connection with its queues and messages. Session data, QR codes and Meta tokens are never returned.",
    minRole: "admin",
    scope: "whatsapps:read",
    mode: "both",
    inputSchema: { whatsapp_id: id() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Whatsapps.show, { params: { id: String(input.whatsapp_id) } })
  },
  {
    name: "update_whatsapp",
    title: "Update WhatsApp connection",
    description:
      "Update the name, default flag, automatic messages, language or queues of a connection. Pairing, session, restart and disconnect are not available.",
    minRole: "admin",
    scope: "whatsapps:write",
    mode: "both",
    inputSchema: {
      whatsapp_id: id(),
      name: z.string().min(1).max(255).optional(),
      is_default: z.boolean().optional(),
      greeting_message: z.string().max(10000).optional(),
      complation_message: z.string().max(10000).optional(),
      out_of_hours_message: z.string().max(10000).optional(),
      rating_message: z.string().max(10000).optional(),
      transfer_message: z.string().max(10000).optional(),
      language: z.string().max(20).optional(),
      queue_ids: z.array(id()).max(50).optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Whatsapps.update, {
        params: { id: String(input.whatsapp_id) },
        body: compact({
          name: input.name,
          isDefault: input.is_default,
          greetingMessage: input.greeting_message,
          complationMessage: input.complation_message,
          outOfHoursMessage: input.out_of_hours_message,
          ratingMessage: input.rating_message,
          transferMessage: input.transfer_message,
          language: input.language,
          queueIds: input.queue_ids
        })
      })
  },

  // ---------------------------------------------------------- indicadores
  {
    name: "get_conversation_stats",
    ...legacy("get_conversation_stats"),
    minRole: "admin",
    scope: "reports:read",
    mode: "both",
    handler: (auth, input) =>
      getConversationStats(
        legacyAuthOf(auth),
        input as Parameters<typeof getConversationStats>[1]
      )
  },
  {
    name: "get_attendant_metrics",
    ...legacy("get_attendant_metrics"),
    minRole: "admin",
    scope: "reports:read",
    mode: "both",
    handler: (auth, input) =>
      getAttendantMetrics(
        legacyAuthOf(auth),
        input as Parameters<typeof getAttendantMetrics>[1]
      )
  },

  // ------------------------------------------------------------ usuarios
  {
    name: "list_users",
    title: "List users",
    description:
      "List the company users (platform super users are never listed).",
    minRole: "admin",
    scope: "users:read",
    mode: "both",
    inputSchema: { search: search(), page: page() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Users.index, {
        query: compact({
          searchParam: input.search,
          pageNumber: str(input.page)
        })
      })
  },
  {
    name: "create_user",
    title: "Create user",
    description:
      "Create a company user with profile admin or user. The `super` flag cannot be set.",
    minRole: "admin",
    scope: "users:write",
    mode: "both",
    inputSchema: {
      name: z.string().min(2).max(255),
      email: z.string().email().max(255),
      password: z.string().min(8).max(128),
      profile: z.enum(["admin", "user"]),
      queue_ids: z.array(id()).max(100).optional(),
      visible_screens: z
        .array(z.string().max(60))
        .max(100)
        .nullable()
        .optional(),
      group_access_ids: z.array(id()).max(500).nullable().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Users.store, {
        body: compact({
          name: input.name,
          email: input.email,
          password: input.password,
          profile: input.profile,
          queueIds: input.queue_ids,
          visibleScreens: input.visible_screens,
          groupAccessIds: input.group_access_ids
        })
      })
  },
  {
    name: "update_user",
    title: "Update user",
    description:
      "Update a company user. Platform super users and user 1 cannot be changed.",
    minRole: "admin",
    scope: "users:write",
    mode: "both",
    inputSchema: {
      user_id: id(),
      name: z.string().min(2).max(255).optional(),
      email: z.string().email().max(255).optional(),
      password: z.string().min(8).max(128).optional(),
      profile: z.enum(["admin", "user"]).optional(),
      queue_ids: z.array(id()).max(100).optional(),
      visible_screens: z
        .array(z.string().max(60))
        .max(100)
        .nullable()
        .optional(),
      group_access_ids: z.array(id()).max(500).nullable().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Users.update, {
        params: { id: String(input.user_id) },
        body: compact({
          name: input.name,
          email: input.email,
          password: input.password,
          profile: input.profile,
          queueIds: input.queue_ids,
          visibleScreens: input.visible_screens,
          groupAccessIds: input.group_access_ids
        })
      })
  },
  {
    name: "delete_user",
    title: "Delete user",
    description:
      "Delete a company user. Platform super users, user 1 and the key owner cannot be deleted.",
    minRole: "admin",
    scope: "users:write",
    mode: "both",
    inputSchema: { user_id: id() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Users.remove, { params: { id: String(input.user_id) } })
  },

  // ------------------------------------------------------ configuracoes
  {
    name: "list_settings",
    title: "List company settings",
    description:
      "List the company settings. Internal keys (prefixed with _) are hidden and secret values are masked.",
    minRole: "admin",
    scope: "settings:read",
    mode: "both",
    inputSchema: {},
    annotations: readOnlyAnnotations,
    handler: auth => v1(auth, Settings.index)
  },
  {
    name: "update_setting",
    title: "Update company setting",
    description:
      "Update one company setting. Internal keys (prefixed with _) are rejected with ERR_NO_PERMISSION.",
    minRole: "admin",
    scope: "settings:write",
    mode: "both",
    inputSchema: {
      key: z.string().min(1).max(64),
      value: z.string().max(10000)
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Settings.update, {
        params: { key: String(input.key) },
        body: { value: input.value }
      })
  },

  // ------------------------------------------- plataforma (superadmin)
  {
    name: "list_companies",
    title: "List companies",
    description: "List the platform companies (tenants).",
    minRole: "superadmin",
    mode: "both",
    inputSchema: { search: search(), page: page() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.listCompanies, {
        query: compact({
          searchParam: input.search,
          pageNumber: str(input.page)
        })
      })
  },
  {
    name: "get_company",
    title: "Get company",
    description: "Get one platform company.",
    minRole: "superadmin",
    mode: "both",
    companyTarget: true,
    inputSchema: { company_id: id() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.showCompany, { params: { id: String(input.company_id) } })
  },
  {
    name: "create_company",
    title: "Create company",
    description:
      "Create a company and its first admin user. password (min 8) is the initial admin password and is required. whatsapp_mode is normal (unofficial) or meta (official) and cannot be changed later.",
    minRole: "superadmin",
    mode: "both",
    inputSchema: {
      name: z.string().min(2).max(255),
      email: z.string().email().max(255),
      password: z.string().min(8).max(128),
      phone: z.string().max(40).nullable().optional(),
      plan_id: id().nullable().optional(),
      due_date: z.string().max(40).nullable().optional(),
      recurrence: z.string().max(40).optional(),
      language: z.string().max(20).optional(),
      timezone: z.string().max(60).nullable().optional(),
      slug: z.string().max(120).nullable().optional(),
      whatsapp_mode: z.enum(["normal", "meta"]).optional(),
      trial_days: z.number().int().min(0).max(3650).optional(),
      due_day: z.number().int().min(1).max(31).optional(),
      campaigns_enabled: z.boolean().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.storeCompany, {
        body: compact({
          name: input.name,
          email: input.email,
          password: input.password,
          phone: input.phone,
          planId: input.plan_id,
          dueDate: input.due_date,
          recurrence: input.recurrence,
          language: input.language,
          timezone: input.timezone,
          slug: input.slug,
          whatsappMode: input.whatsapp_mode,
          trialDays: input.trial_days,
          dueDay: input.due_day,
          campaignsEnabled: input.campaigns_enabled
        })
      })
  },
  {
    name: "update_company",
    title: "Update company",
    description:
      "Update a company: plan, due date, data, or status (true activates, false deactivates). The platform master company can never be deactivated. whatsapp_mode is immutable.",
    minRole: "superadmin",
    mode: "both",
    companyTarget: true,
    inputSchema: {
      company_id: id(),
      name: z.string().min(2).max(255).optional(),
      email: z.string().email().max(255).optional(),
      phone: z.string().max(40).nullable().optional(),
      status: z.boolean().optional(),
      plan_id: id().nullable().optional(),
      due_date: z.string().max(40).nullable().optional(),
      recurrence: z.string().max(40).optional(),
      language: z.string().max(20).optional(),
      timezone: z.string().max(60).nullable().optional(),
      slug: z.string().max(120).nullable().optional(),
      trial_days: z.number().int().min(0).max(3650).optional(),
      due_day: z.number().int().min(1).max(31).optional(),
      campaigns_enabled: z.boolean().optional()
    },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.updateCompany, {
        params: { id: String(input.company_id) },
        body: compact({
          name: input.name,
          email: input.email,
          phone: input.phone,
          status: input.status,
          planId: input.plan_id,
          dueDate: input.due_date,
          recurrence: input.recurrence,
          language: input.language,
          timezone: input.timezone,
          slug: input.slug,
          trialDays: input.trial_days,
          dueDay: input.due_day,
          campaignsEnabled: input.campaigns_enabled
        })
      })
  },
  {
    name: "delete_company",
    title: "Delete company",
    description:
      "Permanently delete a company. It must be deactivated first (update_company status false) and confirm_name must match the company name exactly. The platform master company is protected.",
    minRole: "superadmin",
    mode: "both",
    companyTarget: true,
    inputSchema: { company_id: id(), confirm_name: z.string().min(1).max(255) },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.removeCompany, {
        params: { id: String(input.company_id) },
        query: { confirm: input.confirm_name }
      })
  },
  {
    name: "list_plans",
    title: "List plans",
    description: "List the platform plans.",
    minRole: "superadmin",
    mode: "both",
    inputSchema: { search: search(), page: page() },
    annotations: readOnlyAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.listPlans, {
        query: compact({
          searchParam: input.search,
          pageNumber: str(input.page)
        })
      })
  },
  {
    name: "create_plan",
    title: "Create plan",
    description: "Create a platform plan.",
    minRole: "superadmin",
    mode: "both",
    inputSchema: {
      name: z.string().min(2).max(255),
      users: z.number().int().min(0).optional(),
      connections: z.number().int().min(0).optional(),
      queues: z.number().int().min(0).optional(),
      value: z.number().min(0).optional(),
      currency: z.string().max(8).optional(),
      is_public: z.boolean().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.storePlan, {
        body: compact({
          name: input.name,
          users: input.users,
          connections: input.connections,
          queues: input.queues,
          value: input.value,
          currency: input.currency,
          isPublic: input.is_public
        })
      })
  },
  {
    name: "update_plan",
    title: "Update plan",
    description: "Update a platform plan. Send only the fields that change.",
    minRole: "superadmin",
    mode: "both",
    inputSchema: {
      plan_id: id(),
      name: z.string().min(2).max(255).optional(),
      users: z.number().int().min(0).optional(),
      connections: z.number().int().min(0).optional(),
      queues: z.number().int().min(0).optional(),
      value: z.number().min(0).optional(),
      currency: z.string().max(8).optional(),
      is_public: z.boolean().optional()
    },
    annotations: writeAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.updatePlan, {
        params: { id: String(input.plan_id) },
        body: compact({
          name: input.name,
          users: input.users,
          connections: input.connections,
          queues: input.queues,
          value: input.value,
          currency: input.currency,
          isPublic: input.is_public
        })
      })
  },
  {
    name: "delete_plan",
    title: "Delete plan",
    description:
      "Delete a platform plan. Plans linked to any company cannot be deleted (ERR_PLAN_IN_USE).",
    minRole: "superadmin",
    mode: "both",
    inputSchema: { plan_id: id() },
    annotations: destructiveAnnotations,
    handler: (auth, input) =>
      v1(auth, Admin.removePlan, { params: { id: String(input.plan_id) } })
  }
];

export const API_KEY_TOOLS: Record<string, ApiKeyTool> = Object.fromEntries(
  tools.map(tool => [tool.name, tool])
);

export type ToolDenial = { code: string; status: number } | null;

// Decide se a chave pode ver/chamar a tool. Usado no tools/list, na checagem
// previa do controller e de novo dentro do handler (defesa em profundidade).
export const toolDenialFor = (
  auth: McpApiKeyContext,
  tool: ApiKeyTool
): ToolDenial => {
  if (!roleAtLeast(auth.effectiveRole, tool.minRole)) {
    return { code: "ERR_NO_PERMISSION", status: 403 };
  }
  if (!scopeAllowed(auth.scopes, tool.scope)) {
    return { code: "ERR_INSUFFICIENT_SCOPE", status: 403 };
  }
  // Indicadores agregados leem a empresa toda por SQL e nao filtram por
  // conexao: chave restrita a algumas conexoes nao os enxerga.
  if (tool.scope === "reports:read" && Array.isArray(auth.allowedWhatsappIds)) {
    return { code: "ERR_CONNECTION_NOT_ALLOWED_FOR_KEY", status: 403 };
  }
  return null;
};

export const listToolsFor = (auth: McpApiKeyContext): ApiKeyTool[] =>
  tools.filter(tool => !toolDenialFor(auth, tool));

// Argumentos de empresa explicita so valem nas tools de plataforma. Em
// qualquer outra tool a tentativa e rejeitada (e auditada), nunca ignorada.
const COMPANY_ARGUMENTS = ["companyId", "company_id", "targetCompanyId"];

export const hasForeignCompanyArgument = (
  tool: ApiKeyTool | undefined,
  args: unknown
): boolean => {
  if (tool?.companyTarget) return false;
  if (!args || typeof args !== "object") return false;
  return COMPANY_ARGUMENTS.some(key =>
    Object.prototype.hasOwnProperty.call(args, key)
  );
};

// O papel da chave e relido do banco no inicio da requisicao; antes de
// executar cada tool conferimos de novo, sem cache, que a chave nao foi
// revogada/expirada, que empresa e dono continuam os mesmos e que o dono
// ainda tem o papel exigido pela chave.
export const revalidateApiKey = async (
  auth: McpApiKeyContext
): Promise<void> => {
  const key = await ApiKey.findByPk(auth.apiKeyId, {
    attributes: ["id", "companyId", "userId", "role", "revokedAt", "expiresAt"]
  });
  if (!key || key.revokedAt) {
    throw new AppError("ERR_API_KEY_REVOKED", 401);
  }
  if (key.expiresAt && new Date(key.expiresAt).getTime() <= Date.now()) {
    throw new AppError("ERR_API_KEY_EXPIRED", 401);
  }
  if (
    Number(key.companyId) !== Number(auth.companyId) ||
    Number(key.userId) !== Number(auth.userId) ||
    key.role !== auth.keyRole
  ) {
    throw new AppError("ERR_API_KEY_INVALID", 401);
  }
  const user = await User.findByPk(auth.userId, {
    attributes: ["id", "profile", "super", "companyId"]
  });
  if (!user || Number(user.companyId) !== Number(auth.companyId)) {
    throw new AppError("ERR_API_KEY_INVALID", 401);
  }
  if (ROLE_RANK[key.role] > ROLE_RANK[currentUserRole(user)]) {
    throw new AppError("ERR_API_KEY_ROLE_REVOKED", 403);
  }
};
