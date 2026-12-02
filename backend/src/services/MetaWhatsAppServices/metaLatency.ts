import { logger } from "../../utils/logger";

// Graph API path segments that are part of the API itself. Anything else (ids
// of phone numbers, WABAs, media, templates, or any other value) is replaced by
// a placeholder so logs never carry identifiers or query strings.
const LITERAL_SEGMENT = /^[a-z][a-z_]*$/;

// Names the placeholder after the resource that follows it, so the template
// reads like the Graph docs (e.g. "/{phone_number_id}/messages").
const OWNER_BY_EDGE: Record<string, string> = {
  messages: "{phone_number_id}",
  media: "{phone_number_id}",
  register: "{phone_number_id}",
  deregister: "{phone_number_id}",
  whatsapp_business_profile: "{phone_number_id}",
  message_templates: "{waba_id}",
  phone_numbers: "{waba_id}",
  subscribed_apps: "{waba_id}",
  assigned_users: "{waba_id}"
};

export const sanitizePath = (url: string | undefined | null): string => {
  if (!url) return "/";

  let path = String(url);
  // Drop scheme/host if a full URL was used, then any query string/fragment.
  path = path.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, "");
  path = path.split(/[?#]/)[0];

  const segments = path.split("/").filter(Boolean);
  // A leading API version ("v21.0") is not interesting for the template.
  if (segments.length && /^v\d+(\.\d+)?$/.test(segments[0])) {
    segments.shift();
  }

  const sanitized = segments.map((segment, index) => {
    if (LITERAL_SEGMENT.test(segment)) return segment;
    return OWNER_BY_EDGE[segments[index + 1]] || "{id}";
  });

  return `/${sanitized.join("/")}`;
};

// Instrumentation must never break the path it measures.
const emit = (ok: boolean, entry: Record<string, unknown>, msg: string) => {
  try {
    if (ok) {
      logger.info(entry, msg);
    } else {
      logger.warn(entry, msg);
    }
  } catch {
    // ignore logging failures
  }
};

export const elapsedMs = (startedAt: number): number =>
  Math.max(0, Math.round(Date.now() - startedAt));

interface GraphCallLog {
  method?: string;
  url?: string;
  status?: number | null;
  startedAt?: number;
  ok: boolean;
  errorCode?: string;
}

export const logMetaGraphCall = ({
  method,
  url,
  status,
  startedAt,
  ok,
  errorCode
}: GraphCallLog): void => {
  const entry = {
    event: "meta_graph_call",
    method: (method || "get").toUpperCase(),
    pathTemplate: sanitizePath(url),
    status: typeof status === "number" ? status : null,
    durationMs: typeof startedAt === "number" ? elapsedMs(startedAt) : null,
    ok,
    // Only axios/network codes such as "ECONNABORTED", never messages.
    ...(errorCode && /^[A-Z_]+$/.test(errorCode) ? { errorCode } : {})
  };

  emit(ok, entry, "meta_graph_call");
};

interface WebhookLog {
  field: string;
  kind: "messages" | "statuses";
  itemCount: number;
  startedAt: number;
  ok: boolean;
}

export const logMetaWebhookProcessed = ({
  field,
  kind,
  itemCount,
  startedAt,
  ok
}: WebhookLog): void => {
  const entry = {
    event: "meta_webhook_processed",
    // Graph field names are fixed identifiers ("messages", ...); anything else
    // is collapsed so a malformed payload can't inject values into the log.
    field: LITERAL_SEGMENT.test(field || "") ? field : "unknown",
    kind,
    itemCount,
    durationMs: elapsedMs(startedAt),
    ok
  };

  emit(ok, entry, "meta_webhook_processed");
};
