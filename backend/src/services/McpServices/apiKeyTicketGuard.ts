import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import {
  canSeeTicket,
  isAdminActor,
  loadActorScope
} from "../ApiKeyServices/ticketAccess";
import { McpApiKeyContext, actorOfMcp } from "./McpAuth";

// As tools de conversa originais (list_conversations, read_conversation[s])
// leem por SQL a empresa inteira. Para a chave `user` (ou chave restrita a
// algumas conexoes) cada ticket passa pela mesma regra de visibilidade da
// API v1 (ticketAccess) antes de sair.
export const needsTicketGuard = (auth: McpApiKeyContext): boolean =>
  auth.effectiveRole === "user" || Array.isArray(auth.allowedWhatsappIds);

export const visibleTicketIds = async (
  auth: McpApiKeyContext,
  ticketIds: number[]
): Promise<Set<number>> => {
  const ids = Array.from(new Set(ticketIds.map(Number))).filter(
    id => Number.isSafeInteger(id) && id > 0
  );
  if (!ids.length) return new Set();
  const actor = actorOfMcp(auth);
  const tickets = await Ticket.findAll({
    where: { id: { [Op.in]: ids }, companyId: auth.companyId },
    attributes: [
      "id",
      "userId",
      "queueId",
      "status",
      "isGroup",
      "contactId",
      "whatsappId"
    ],
    include: [{ model: Contact, attributes: ["id", "groupMode"] }]
  });
  const scope = isAdminActor(actor) ? undefined : await loadActorScope(actor);
  const visible = new Set<number>();
  // eslint-disable-next-line no-restricted-syntax
  for (const ticket of tickets) {
    if (await canSeeTicket(actor, ticket, scope)) visible.add(ticket.id);
  }
  return visible;
};

export const assertTicketVisible = async (
  auth: McpApiKeyContext,
  ticketId: number
): Promise<void> => {
  const visible = await visibleTicketIds(auth, [ticketId]);
  if (!visible.has(Number(ticketId))) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
};
