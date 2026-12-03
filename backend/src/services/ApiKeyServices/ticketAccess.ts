import AppError from "../../errors/AppError";
import { ApiKeyRole } from "../../models/ApiKey";
import Ticket from "../../models/Ticket";
import {
  canReadTicket,
  getHistoryAccessMode
} from "../TicketServices/TicketHistoryAccess";
import {
  getUserGroupScope,
  hasGroupAccess
} from "../WhatsappGroupServices/GroupAccessService";
import { roleAtLeast } from "./roles";

// Adaptador de visibilidade de tickets para a API externa. Usa so as regras
// que ja existem na main (canReadTicket, filas do usuario, acesso a grupos)
// e fecha as lacunas para o papel `user`: filas pedidas sao cruzadas com as
// filas reais e o envio exige ser o dono do atendimento aberto.
export interface ApiActor {
  userId: number;
  companyId: number;
  role: ApiKeyRole;
  allowedWhatsappIds: number[] | null;
}

export interface ActorScope {
  queueIds: number[];
  groupAccessIds: number[] | null;
  mode: "queue" | "owner";
}

type TicketLike = Pick<
  Ticket,
  "id" | "userId" | "queueId" | "status" | "isGroup" | "contactId"
> & {
  whatsappId?: number | null;
  contact?: { groupMode?: string | null } | null;
};

export const isAdminActor = (actor: ApiActor): boolean =>
  roleAtLeast(actor.role, "admin");

export const loadActorScope = async (actor: ApiActor): Promise<ActorScope> => {
  const { queueIds, groupAccessIds } = await getUserGroupScope(
    actor.userId,
    actor.companyId
  );
  return {
    queueIds,
    groupAccessIds,
    mode: await getHistoryAccessMode(actor.companyId)
  };
};

export const isWhatsappAllowed = (
  actor: ApiActor,
  whatsappId: number | null | undefined
): boolean =>
  !Array.isArray(actor.allowedWhatsappIds) ||
  (whatsappId != null && actor.allowedWhatsappIds.includes(Number(whatsappId)));

export const assertWhatsappAllowed = (
  actor: ApiActor,
  whatsappId: number | null | undefined
): void => {
  if (!isWhatsappAllowed(actor, whatsappId)) {
    throw new AppError("ERR_CONNECTION_NOT_ALLOWED_FOR_KEY", 403);
  }
};

const groupAllowed = (
  actor: ApiActor,
  ticket: TicketLike,
  scope: ActorScope
): Promise<boolean> =>
  hasGroupAccess(
    ticket.contactId,
    actor.companyId,
    ticket.contact?.groupMode,
    scope.queueIds,
    scope.groupAccessIds
  );

export const canSeeTicket = async (
  actor: ApiActor,
  ticket: TicketLike,
  scope?: ActorScope
): Promise<boolean> => {
  if (!isWhatsappAllowed(actor, ticket.whatsappId)) return false;
  if (isAdminActor(actor)) return true;
  const resolved = scope || (await loadActorScope(actor));
  if (ticket.isGroup) return groupAllowed(actor, ticket, resolved);
  if (
    canReadTicket(
      "user",
      actor.userId,
      resolved.queueIds,
      ticket,
      resolved.mode
    )
  ) {
    return true;
  }
  return (
    ticket.status === "pending" &&
    ticket.queueId != null &&
    resolved.queueIds.includes(Number(ticket.queueId))
  );
};

export const assertCanSeeTicket = async (
  actor: ApiActor,
  ticket: TicketLike,
  scope?: ActorScope
): Promise<void> => {
  assertWhatsappAllowed(actor, ticket.whatsappId);
  if (!(await canSeeTicket(actor, ticket, scope))) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
};

// Alterar (aceitar, transferir, encerrar): dono do ticket ou ticket pendente
// numa fila do usuario.
export const assertCanActOnTicket = async (
  actor: ApiActor,
  ticket: TicketLike
): Promise<void> => {
  assertWhatsappAllowed(actor, ticket.whatsappId);
  if (isAdminActor(actor)) return;
  const scope = await loadActorScope(actor);
  if (ticket.isGroup) {
    if (await groupAllowed(actor, ticket, scope)) return;
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const owner = Number(ticket.userId) === actor.userId;
  const pendingInMyQueue =
    ticket.status === "pending" &&
    ticket.queueId != null &&
    scope.queueIds.includes(Number(ticket.queueId));
  if (!owner && !pendingInMyQueue) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
};

// Enviar: `user` so envia no proprio atendimento aberto (ticket pendente
// precisa ser aceito antes).
export const assertCanSend = async (
  actor: ApiActor,
  ticket: TicketLike
): Promise<void> => {
  assertWhatsappAllowed(actor, ticket.whatsappId);
  if (isAdminActor(actor)) return;
  if (ticket.isGroup) {
    const scope = await loadActorScope(actor);
    if (await groupAllowed(actor, ticket, scope)) return;
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  if (Number(ticket.userId) !== actor.userId || ticket.status !== "open") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
};
