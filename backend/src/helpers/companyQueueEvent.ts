import { emitToCompany } from "./emitToCompany";

// Campos lidos pela tela de filas (pages/Queues) ao receber company-X-queue.
type QueueEventSource = {
  id: number;
  name: string;
  color: string;
  greetingMessage?: string | null;
  order?: number | null;
  get?: (key: string) => unknown;
};

// optionsCount é um atributo calculado da listagem; só existe via get().
const optionsCountOf = (queue: QueueEventSource): unknown => {
  if (typeof queue.get === "function") return queue.get("optionsCount");
  return (queue as { optionsCount?: unknown }).optionsCount;
};

export const companyQueueEvent = (queue: QueueEventSource) => ({
  id: queue.id,
  name: queue.name,
  color: queue.color,
  greetingMessage: queue.greetingMessage,
  order: queue.order,
  optionsCount: optionsCountOf(queue)
});

export const emitCompanyQueue = (
  companyId: unknown,
  payload:
    | { action: "create" | "update"; queue: QueueEventSource }
    | { action: "reorder"; queues: QueueEventSource[] }
    | { action: "delete"; queueId: number }
): boolean => {
  let body: Record<string, unknown> = payload;
  if ("queue" in payload) {
    body = { action: payload.action, queue: companyQueueEvent(payload.queue) };
  } else if ("queues" in payload) {
    body = {
      action: payload.action,
      queues: payload.queues.map(companyQueueEvent)
    };
  }

  return emitToCompany(companyId, id => `company-${id}-queue`, body);
};
