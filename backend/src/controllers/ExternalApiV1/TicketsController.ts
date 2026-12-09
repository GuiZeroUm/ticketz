import { Request, Response } from "express";
import { Mutex } from "async-mutex";
import AppError from "../../errors/AppError";
import { getIO } from "../../libs/socket";
import Contact from "../../models/Contact";
import Queue from "../../models/Queue";
import Ticket from "../../models/Ticket";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import CreateTicketService from "../../services/TicketServices/CreateTicketService";
import DeleteTicketService from "../../services/TicketServices/DeleteTicketService";
import ListTicketsService from "../../services/TicketServices/ListTicketsService";
import ShowTicketService from "../../services/TicketServices/ShowTicketService";
import UpdateTicketService from "../../services/TicketServices/UpdateTicketService";
import {
  ApiActor,
  assertCanActOnTicket,
  assertCanSeeTicket,
  assertWhatsappAllowed,
  canSeeTicket,
  isAdminActor,
  isWhatsappAllowed,
  loadActorScope
} from "../../services/ApiKeyServices/ticketAccess";
import { actorOf, parseId, parseIdList, plain } from "./helpers";

const updateMutex = new Mutex();
const TICKET_STATUSES = ["open", "pending", "closed"];

export const serializeTicket = (ticket: Ticket): Record<string, unknown> => {
  const data = plain(ticket);
  const user = data.user as Record<string, unknown> | undefined;
  if (user && typeof user === "object") delete user.socketSessions;
  return data;
};

// Busca sempre limitada a empresa da chave: outra empresa vira 404.
export const loadTicket = async (
  actor: ApiActor,
  rawId: unknown
): Promise<Ticket> => {
  const id = parseId(rawId, "ERR_NO_TICKET_FOUND");
  const exists = await Ticket.findOne({
    where: { id, companyId: actor.companyId },
    attributes: ["id"]
  });
  if (!exists) throw new AppError("ERR_NO_TICKET_FOUND", 404);
  return ShowTicketService(id, actor.companyId);
};

const assertQueueInCompany = async (
  queueId: unknown,
  companyId: number
): Promise<number | null> => {
  if (queueId === undefined) return undefined;
  if (queueId === null) return null;
  const id = parseId(queueId, "ERR_QUEUE_NOT_FOUND");
  const count = await Queue.count({ where: { id, companyId } });
  if (!count) throw new AppError("ERR_QUEUE_NOT_FOUND", 404);
  return id;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const query = req.query as Record<string, string>;
  const requested = parseIdList(query.queueIds);
  const admin = isAdminActor(actor);
  const scope = admin ? null : await loadActorScope(actor);

  let queueIds = requested;
  if (!admin) {
    // Nunca confiar nas filas pedidas: sempre a intersecao com as filas
    // reais do usuario.
    queueIds = requested.length
      ? requested.filter(id => scope.queueIds.includes(id))
      : scope.queueIds;
    if (!queueIds.length) return res.json({ tickets: [], count: 0 });
  }

  if (query.status && !TICKET_STATUSES.includes(query.status)) {
    throw new AppError("ERR_INVALID_TICKET_STATUS", 400);
  }

  const { tickets, count } = await ListTicketsService({
    searchParam: query.searchParam,
    isSearch: query.isSearch === "true",
    contactId: Number(query.contactId) || undefined,
    tags: parseIdList(query.tags),
    users: parseIdList(query.users),
    nextUpdatedAt: query.nextUpdatedAt,
    status: query.status,
    groups: query.groups,
    date: query.date,
    updatedAt: query.updatedAt,
    showAll: admin && query.showAll === "true" ? "true" : undefined,
    withUnreadMessages: query.withUnreadMessages,
    userId: String(actor.userId),
    queueIds,
    companyId: actor.companyId
  });

  const visible: Ticket[] = [];
  // eslint-disable-next-line no-restricted-syntax
  for (const ticket of tickets) {
    if (await canSeeTicket(actor, ticket, scope || undefined)) {
      visible.push(ticket);
    }
  }

  const filtered = visible.length !== tickets.length;
  return res.json({
    tickets: visible.map(serializeTicket),
    count: filtered ? visible.length : count
  });
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const ticket = await loadTicket(actor, req.params.id);
  await assertCanSeeTicket(actor, ticket);
  return res.json(serializeTicket(ticket));
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const { contactId, queueId, whatsappId } = req.body || {};

  const contact = await Contact.findOne({
    where: {
      id: parseId(contactId, "ERR_NO_CONTACT_FOUND"),
      companyId: actor.companyId
    },
    attributes: ["id"]
  });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);

  const queue = await assertQueueInCompany(queueId, actor.companyId);
  if (!isAdminActor(actor) && queue) {
    const scope = await loadActorScope(actor);
    if (!scope.queueIds.includes(queue)) {
      throw new AppError("ERR_NO_PERMISSION", 403);
    }
  }

  let connectionId: number | undefined;
  if (whatsappId !== undefined && whatsappId !== null) {
    connectionId = parseId(whatsappId, "ERR_WAPP_NOT_FOUND");
    const connection = await Whatsapp.count({
      where: { id: connectionId, companyId: actor.companyId }
    });
    if (!connection) throw new AppError("ERR_WAPP_NOT_FOUND", 404);
  } else if (Array.isArray(actor.allowedWhatsappIds)) {
    throw new AppError("ERR_WHATSAPP_REQUIRED_FOR_KEY", 400);
  }
  if (connectionId) assertWhatsappAllowed(actor, connectionId);

  const ticket = await CreateTicketService({
    contactId: contact.id,
    userId: actor.userId,
    companyId: actor.companyId,
    queueId: queue || undefined,
    whatsappId: connectionId
  });

  if (!isWhatsappAllowed(actor, ticket.whatsappId)) {
    throw new AppError("ERR_CONNECTION_NOT_ALLOWED_FOR_KEY", 403);
  }

  getIO()
    .to(`company-${actor.companyId}-${ticket.status}`)
    .to(`queue-${ticket.queueId}-${ticket.status}`)
    .emit(`company-${actor.companyId}-ticket`, { action: "update", ticket });

  return res.status(201).json(serializeTicket(ticket));
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const current = await loadTicket(actor, req.params.id);
  await assertCanActOnTicket(actor, current);

  if (current.isGroup && current.contact?.groupMode !== "ticket") {
    throw new AppError("ERR_GROUP_CONVERSATION_NOT_TICKET", 400);
  }

  const body = req.body || {};
  const ticketData: {
    status?: string;
    queueId?: number | null;
    userId?: number | null;
    justClose?: boolean;
  } = {};

  if (body.status !== undefined) {
    if (!TICKET_STATUSES.includes(body.status)) {
      throw new AppError("ERR_INVALID_TICKET_STATUS", 400);
    }
    ticketData.status = body.status;
  }
  if (body.queueId !== undefined) {
    ticketData.queueId = await assertQueueInCompany(
      body.queueId,
      actor.companyId
    );
  }
  if (body.userId !== undefined) {
    if (body.userId === null) {
      ticketData.userId = null;
    } else {
      const userId = parseId(body.userId, "ERR_NO_USER_FOUND");
      const exists = await User.count({
        where: { id: userId, companyId: actor.companyId }
      });
      if (!exists) throw new AppError("ERR_NO_USER_FOUND", 404);
      ticketData.userId = userId;
    }
  }
  if (body.justClose !== undefined) ticketData.justClose = !!body.justClose;

  // Aceitar ticket pendente como `user`: o ticket passa para o proprio
  // usuario, nunca para um terceiro.
  if (
    !isAdminActor(actor) &&
    current.status === "pending" &&
    ticketData.status === "open" &&
    ticketData.userId !== undefined &&
    ticketData.userId !== actor.userId
  ) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { ticket } = await updateMutex.runExclusive(() =>
    UpdateTicketService({
      ticketData,
      ticketId: current.id,
      reqUserId: actor.userId
    })
  );

  return res.json(serializeTicket(ticket));
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const current = await loadTicket(actor, req.params.id);
  assertWhatsappAllowed(actor, current.whatsappId);

  const ticket = await DeleteTicketService(String(current.id));

  getIO()
    .to(String(current.id))
    .to(`company-${actor.companyId}-${ticket.status}`)
    .to(`company-${actor.companyId}-notification`)
    .to(`queue-${ticket.queueId}-${ticket.status}`)
    .to(`queue-${ticket.queueId}-notification`)
    .emit(`company-${actor.companyId}-ticket`, {
      action: "delete",
      ticketId: current.id
    });

  return res.json({ deleted: true, id: current.id });
};
