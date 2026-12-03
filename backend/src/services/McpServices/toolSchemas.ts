import { z } from "zod";
import { QUICK_MESSAGE_LIMITS } from "./McpQuickMessageService";
import { SCHEDULE_LIMITS } from "./McpScheduleService";

// Definicao (titulo, descricao, schema e anotacoes) das 14 tools originais do
// conector OAuth. Fica num modulo proprio para que a conexao por chave de API
// exponha exatamente o mesmo contrato com os mesmos nomes.

export const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false
};

// Escrita não destrutiva: cria ou edita um registro sem apagar nada. O
// idempotentHint falso avisa o cliente de que repetir a chamada cria de novo,
// então o ChatGPT confirma com o usuário antes de executar.
export const writeAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false
};

// Escrita que remove dados ou age fora do Espaço Whats (envio ao cliente):
// o cliente MCP deve pedir confirmação explícita.
export const destructiveAnnotations = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: false,
  openWorldHint: false
};

export const sendAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true
};

export const filtersSchema = {
  date_from: z.string().max(40).optional(),
  date_to: z.string().max(40).optional(),
  status: z.enum(["open", "pending", "closed"]).optional(),
  attendant_id: z.number().int().positive().optional(),
  queue_id: z.number().int().positive().optional(),
  tag_id: z.number().int().positive().optional()
};

// preview_schedule e create_schedule descrevem o mesmo agendamento: um schema
// só garante que simular e criar aceitem exatamente os mesmos argumentos.
// mediaPath e afins ficam fora de propósito: o modelo não referencia arquivos
// do servidor.
export const scheduleInputSchema = {
  kind: z.enum(["ONCE", "BIRTHDAY", "COMMEMORATIVE"]),
  body: z.string().min(1).max(SCHEDULE_LIMITS.bodyMaxLength),
  audience_mode: z.enum(["ALL", "SELECTED"]),
  contact_ids: z
    .array(z.number().int().positive())
    .min(1)
    .max(SCHEDULE_LIMITS.maxSelectedContacts)
    .optional(),
  send_at: z.string().min(1).max(40).optional(),
  send_time: z.string().min(1).max(5).optional(),
  timezone: z.string().min(1).max(60).optional(),
  commemorative_date_id: z.number().int().positive().optional()
};

export const previewScheduleInputSchema = {
  schedule_id: z.number().int().positive().optional(),
  kind: scheduleInputSchema.kind.optional(),
  body: scheduleInputSchema.body.optional(),
  audience_mode: scheduleInputSchema.audience_mode.optional(),
  contact_ids: scheduleInputSchema.contact_ids,
  send_at: scheduleInputSchema.send_at,
  send_time: scheduleInputSchema.send_time,
  timezone: scheduleInputSchema.timezone,
  commemorative_date_id: scheduleInputSchema.commemorative_date_id
};

export const confirmedScheduleInputSchema = {
  ...scheduleInputSchema,
  confirmation_token: z.string().min(1).max(200),
  confirmed: z.literal(true)
};

export type LegacyToolDefinition = {
  title: string;
  description: string;
  inputSchema: Record<string, z.ZodTypeAny>;
  annotations: Record<string, boolean>;
};

export const LEGACY_TOOLS: Record<string, LegacyToolDefinition> = {
  get_espaco_whats_context: {
    title: "Get Espaço Whats context",
    description:
      "Get tenant context, stable IDs, limits, and capabilities before querying data.",
    inputSchema: {},
    annotations: readOnlyAnnotations
  },
  get_conversation_stats: {
    title: "Get conversation statistics",
    description:
      "Calculate deterministic conversation and message aggregates without reading message text.",
    inputSchema: filtersSchema,
    annotations: readOnlyAnnotations
  },
  get_attendant_metrics: {
    title: "Get attendant metrics",
    description:
      "Calculate deterministic volume, rating, wait-time, and service-time metrics by attendant.",
    inputSchema: {
      date_from: filtersSchema.date_from,
      date_to: filtersSchema.date_to
    },
    annotations: readOnlyAnnotations
  },
  list_conversations: {
    title: "List conversations",
    description:
      "List compact conversation metadata, including contact nickname, birthday, and language. The contact filter matches name, nickname, phone, or e-mail. Follow nextCursor until coverage is complete for global analysis.",
    inputSchema: {
      ...filtersSchema,
      contact: z.string().min(1).max(80).optional(),
      rating: z.number().int().min(1).max(5).optional(),
      cursor: z.string().max(2048).optional(),
      limit: z.number().int().min(1).max(100).optional()
    },
    annotations: readOnlyAnnotations
  },
  list_contacts: {
    title: "List contacts",
    description:
      "List the contact directory with nickname, birthday (day and month only), language, tags, and custom fields. Filter by birthday_month or birthday_day to find upcoming birthdays. Follow nextCursor until coverage is complete.",
    inputSchema: {
      search: z.string().min(1).max(80).optional(),
      tag_id: z.number().int().positive().optional(),
      language: z.string().max(20).optional(),
      birthday_month: z.number().int().min(1).max(12).optional(),
      birthday_day: z.number().int().min(1).max(31).optional(),
      has_birthday: z.boolean().optional(),
      cursor: z.string().max(2048).optional(),
      limit: z.number().int().min(1).max(200).optional()
    },
    annotations: readOnlyAnnotations
  },
  list_schedules: {
    title: "List schedules",
    description:
      "List one-time, birthday, and commemorative-date schedules with audience mode, next occurrence, message template, and delivery counters. date_from and date_to filter the next occurrence and accept future dates.",
    inputSchema: {
      date_from: filtersSchema.date_from,
      date_to: filtersSchema.date_to,
      kind: z.enum(["ONCE", "BIRTHDAY", "COMMEMORATIVE"]).optional(),
      status: z.string().max(40).optional(),
      active: z.boolean().optional(),
      contact_id: z.number().int().positive().optional(),
      commemorative_date_id: z.number().int().positive().optional(),
      cursor: z.string().max(2048).optional(),
      limit: z.number().int().min(1).max(100).optional()
    },
    annotations: readOnlyAnnotations
  },
  read_conversations: {
    title: "Read conversations",
    description:
      "Read up to 25 conversations, subject to 500-message and 200-KiB response limits.",
    inputSchema: {
      ticketIds: z.array(z.number().int().positive()).min(1).max(25)
    },
    annotations: readOnlyAnnotations
  },
  read_conversation: {
    title: "Read one conversation",
    description: "Read or continue one conversation in chronological order.",
    inputSchema: {
      ticket_id: z.number().int().positive(),
      cursor: z.string().max(2048).optional(),
      limit: z.number().int().min(1).max(200).optional()
    },
    annotations: readOnlyAnnotations
  },
  list_quick_messages: {
    title: "List quick replies",
    description:
      "List the quick replies (canned responses) the connected user can see, with the shortcode an attendant types after / in the chat. Call this before creating or updating one to check which shortcodes are already taken.",
    inputSchema: {},
    annotations: readOnlyAnnotations
  },
  create_quick_message: {
    title: "Create a quick reply",
    description:
      "Create a quick reply owned by the connected user. shortcode is the typed trigger without the leading slash, has no spaces, and must not already exist. message is the full text an attendant will send. Always confirm the exact shortcode and the final message text with the user before calling, and never invent business facts: ask the user for anything you do not already know about the company.",
    inputSchema: {
      shortcode: z
        .string()
        .min(1)
        .max(QUICK_MESSAGE_LIMITS.shortcodeMaxLength + 1),
      message: z.string().min(1).max(QUICK_MESSAGE_LIMITS.messageMaxLength)
    },
    annotations: writeAnnotations
  },
  update_quick_message: {
    title: "Update a quick reply",
    description:
      "Update the shortcode, the message, or both of an existing quick reply. Get quick_message_id from list_quick_messages, send only the fields that change, and confirm the new text with the user first. The original owner is preserved.",
    inputSchema: {
      quick_message_id: z.number().int().positive(),
      shortcode: z
        .string()
        .min(1)
        .max(QUICK_MESSAGE_LIMITS.shortcodeMaxLength + 1)
        .optional(),
      message: z
        .string()
        .min(1)
        .max(QUICK_MESSAGE_LIMITS.messageMaxLength)
        .optional()
    },
    annotations: writeAnnotations
  },
  preview_schedule: {
    title: "Preview a schedule",
    description:
      "Simulate a create or update without saving. For a new schedule, omit schedule_id and provide kind, body, audience_mode, and the applicable date/time fields. For an edit, provide schedule_id plus only the desired changes; the stored fields are merged for the simulation. The result contains audience counts, missing variables, next occurrence, timezone, rendered sample, and a short-lived confirmationToken bound to the exact final configuration. Show all preview details and the exact final text, then wait for explicit user confirmation in a later turn. Any field change requires a new preview.",
    inputSchema: previewScheduleInputSchema,
    annotations: readOnlyAnnotations
  },
  create_schedule: {
    title: "Create a schedule",
    description:
      "Create a scheduled WhatsApp message owned by the connected user. kind ONCE delivers once at send_at; BIRTHDAY delivers annually on each eligible contact birthday at send_time; COMMEMORATIVE delivers annually on the linked date at send_time. audience_mode ALL is the default for birthday requests and automatically filters to WhatsApp contacts with a valid birthday; SELECTED uses contact_ids from list_contacts. body accepts only variables from get_espaco_whats_context. For coupon requests, do not invent the code, benefit, validity, or conditions. This tool requires the unexpired confirmation_token returned by a matching preview_schedule and confirmed true, which may only be supplied after the user explicitly approves the preview in a later turn. It sends nothing immediately and accepts no media, attachment, or media URL.",
    inputSchema: confirmedScheduleInputSchema,
    annotations: writeAnnotations
  },
  update_schedule: {
    title: "Update a schedule",
    description:
      "Update an existing schedule's kind, message, audience, selected contacts, date/time, timezone, or commemorative occasion. Get schedule_id from list_schedules and send only changed fields. send_at applies to the final ONCE kind; send_time to final BIRTHDAY or COMMEMORATIVE kinds; commemorative_date_id only to COMMEMORATIVE. First call preview_schedule with schedule_id and the same changes. Report its full result, wait for explicit confirmation in a later turn, then pass its confirmationToken with confirmed true. Updating rebuilds pending deliveries and resets counters; an ONCE schedule that started cannot change. Existing media is preserved but cannot be added, replaced, or removed here. Deleting, pausing, and sending early are unavailable.",
    inputSchema: {
      schedule_id: z.number().int().positive(),
      kind: z.enum(["ONCE", "BIRTHDAY", "COMMEMORATIVE"]).optional(),
      body: z.string().min(1).max(SCHEDULE_LIMITS.bodyMaxLength).optional(),
      audience_mode: z.enum(["ALL", "SELECTED"]).optional(),
      contact_ids: z
        .array(z.number().int().positive())
        .min(1)
        .max(SCHEDULE_LIMITS.maxSelectedContacts)
        .optional(),
      send_at: z.string().min(1).max(40).optional(),
      send_time: z.string().min(1).max(5).optional(),
      timezone: z.string().min(1).max(60).optional(),
      commemorative_date_id: z.number().int().positive().optional(),
      confirmation_token: z.string().min(1).max(200),
      confirmed: z.literal(true)
    },
    annotations: writeAnnotations
  }
};
