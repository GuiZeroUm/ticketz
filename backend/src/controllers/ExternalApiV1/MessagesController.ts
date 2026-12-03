import { Request, Response } from "express";
import fs from "fs";
import AppError from "../../errors/AppError";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import Whatsapp from "../../models/Whatsapp";
import * as MessageController from "../MessageController";
import ListMessagesService from "../../services/MessageServices/ListMessagesService";
import SendTicketTemplateService from "../../services/MetaWhatsAppServices/SendTicketTemplateService";
import { postMetaInteractiveMenu } from "../../services/MetaWhatsAppServices/SendMetaInteractiveMessageService";
import PersistMetaOutboundMessageService from "../../services/MetaWhatsAppServices/PersistMetaOutboundMessageService";
import GetTicketServiceWindowService from "../../services/TicketServices/TicketServiceWindowService";
import {
  ApiActor,
  assertCanSeeTicket,
  assertCanSend,
  isAdminActor,
  loadActorScope
} from "../../services/ApiKeyServices/ticketAccess";
import { unofficialSendLimiter } from "../../services/ApiKeyServices/rateLimiter";
import { actorOf, delegate, plain } from "./helpers";
import { loadTicket } from "./TicketsController";

const MAX_BODY_LENGTH = 4096;
const MESSAGE_TYPES = ["text", "media", "template", "interactive"];

const cleanupFiles = (req: Request): void => {
  const files = (req.files as Express.Multer.File[]) || [];
  files.forEach(file => {
    if (file?.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
  });
};

// dataJson guarda o payload bruto do provedor (chaves de midia inclusive).
const serializeMessage = (message: Message): Record<string, unknown> => {
  const data = plain(message);
  delete data.dataJson;
  const quoted = data.quotedMsg as Record<string, unknown> | undefined;
  if (quoted && typeof quoted === "object") delete quoted.dataJson;
  return data;
};

const loadConnection = async (ticket: Ticket): Promise<Whatsapp> => {
  if (ticket.channel && ticket.channel !== "whatsapp") {
    throw new AppError("ERR_INVALID_CHANNEL", 400);
  }
  const connection = await Whatsapp.findByPk(ticket.whatsappId);
  if (!connection || connection.companyId !== ticket.companyId) {
    throw new AppError("ERR_WAPP_NOT_FOUND", 404);
  }
  if (connection.status !== "CONNECTED") {
    throw new AppError("ERR_WAPP_NOT_CONNECTED", 400);
  }
  return connection;
};

// Trava anti-ban do modo nao oficial: envios por minuto por chave.
const assertUnofficialSendBudget = (req: Request): void => {
  const result = unofficialSendLimiter.hit(`send:${req.apiKey.id}`);
  if (!result.allowed) {
    throw new AppError("ERR_API_RATE_LIMIT", 429);
  }
};

const assertWindowOpen = async (ticket: Ticket): Promise<void> => {
  if (ticket.isGroup) return;
  const window = await GetTicketServiceWindowService(ticket);
  if (!window.open) throw new AppError("ERR_META_WINDOW_CLOSED", 403);
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const ticket = await loadTicket(actor, req.params.id);
  await assertCanSeeTicket(actor, ticket);

  const queueIds = isAdminActor(actor)
    ? []
    : (await loadActorScope(actor)).queueIds;

  const { messages, count, hasMore, nextId } = await ListMessagesService({
    ticketId: String(ticket.id),
    companyId: actor.companyId,
    nextId: typeof req.query.nextId === "string" ? req.query.nextId : undefined,
    queues: queueIds,
    accessUser: {
      id: actor.userId,
      profile: isAdminActor(actor) ? "admin" : "user",
      queueIds
    }
  });

  return res.json({
    messages: messages.map(serializeMessage),
    count,
    hasMore,
    nextId
  });
};

const sendTemplate = async (
  req: Request,
  res: Response,
  ticket: Ticket,
  connection: Whatsapp,
  actor: ApiActor
): Promise<Response> => {
  if (connection.apiMode !== "official") {
    throw new AppError("ERR_WAPP_OFFICIAL_MODE_ONLY", 400);
  }
  if (ticket.isGroup) throw new AppError("ERR_META_TEMPLATE_ON_GROUP", 400);
  const template = req.body?.template || {};
  if (typeof template.name !== "string" || !template.name.trim()) {
    throw new AppError("ERR_META_TEMPLATE_REQUIRED", 400);
  }
  await SendTicketTemplateService({
    ticket,
    name: template.name.trim(),
    language: template.language,
    parameters: Array.isArray(template.parameters)
      ? template.parameters.map(String)
      : [],
    userId: actor.userId
  });
  return res.status(201).json({ sent: true, type: "template" });
};

const sendInteractive = async (
  req: Request,
  res: Response,
  ticket: Ticket,
  connection: Whatsapp,
  actor: ApiActor
): Promise<Response> => {
  if (connection.apiMode !== "official") {
    throw new AppError("ERR_WAPP_OFFICIAL_MODE_ONLY", 400);
  }
  if (ticket.isGroup) throw new AppError("ERR_META_INTERACTIVE_ON_GROUP", 400);
  await assertWindowOpen(ticket);
  const interactive = req.body?.interactive || {};
  const body = String(interactive.body || req.body?.body || "").trim();
  const options = Array.isArray(interactive.options)
    ? interactive.options.map((option: { id?: unknown; title?: unknown }) => ({
        id: String(option?.id ?? ""),
        title: String(option?.title ?? "")
      }))
    : [];
  const to = String(ticket.contact?.number || "").replace(/\D/g, "");
  const wamid = await postMetaInteractiveMenu(connection, to, body, options);
  await PersistMetaOutboundMessageService({
    wamid,
    body,
    ticket,
    userId: actor.userId
  });
  return res.status(201).json({ sent: true, type: "interactive", id: wamid });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  try {
    const actor = actorOf(req);
    const ticket = await loadTicket(actor, req.params.id);
    await assertCanSend(actor, ticket);
    const connection = await loadConnection(ticket);
    const official = connection.apiMode === "official";
    const files = (req.files as Express.Multer.File[]) || [];
    const type = req.body?.type || (files.length ? "media" : "text");

    if (!MESSAGE_TYPES.includes(type)) {
      throw new AppError("ERR_INVALID_MESSAGE_TYPE", 400);
    }
    if (type === "template") {
      return await sendTemplate(req, res, ticket, connection, actor);
    }
    if (type === "interactive") {
      return await sendInteractive(req, res, ticket, connection, actor);
    }

    const body = typeof req.body?.body === "string" ? req.body.body : "";
    if (type === "media" && !files.length) {
      throw new AppError("ERR_MEDIA_REQUIRED", 400);
    }
    if (type === "text" && !body.trim()) {
      throw new AppError("ERR_MESSAGE_BODY_REQUIRED", 400);
    }
    if (body.length > MAX_BODY_LENGTH) {
      throw new AppError("ERR_MESSAGE_BODY_TOO_LONG", 400);
    }
    if (official) {
      await assertWindowOpen(ticket);
    } else {
      assertUnofficialSendBudget(req);
    }

    // Reaproveita o envio da sessao (Baileys ou Cloud API), com
    // verificacao de contato, citacao e midia.
    req.body = {
      body,
      quotedMsgId:
        typeof req.body?.quotedMsgId === "string"
          ? req.body.quotedMsgId
          : undefined
    };
    if (!files.length) req.files = undefined;
    await delegate(
      MessageController.store,
      req,
      {
        send: () => res.status(201).json({ sent: true, type })
      } as unknown as Response,
      { ticketId: String(ticket.id) }
    );
    return res;
  } catch (error) {
    cleanupFiles(req);
    throw error;
  }
};

const loadMessage = async (actor: ApiActor, id: string) => {
  const message = await Message.findOne({
    where: { id, companyId: actor.companyId },
    attributes: ["id", "ticketId", "companyId", "fromMe"]
  });
  if (!message) throw new AppError("ERR_MESSAGE_NOT_FOUND", 404);
  const ticket = await loadTicket(actor, message.ticketId);
  return { message, ticket };
};

const assertUnofficial = async (ticket: Ticket): Promise<void> => {
  const connection = await loadConnection(ticket);
  if (connection.apiMode === "official") {
    throw new AppError("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED", 400);
  }
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const { ticket } = await loadMessage(actor, req.params.id);
  await assertCanSend(actor, ticket);
  await assertUnofficial(ticket);
  const body = typeof req.body?.body === "string" ? req.body.body : "";
  if (!body.trim()) throw new AppError("ERR_MESSAGE_BODY_REQUIRED", 400);
  assertUnofficialSendBudget(req);
  req.body = { body };
  await delegate(
    MessageController.edit,
    req,
    { send: () => res.json({ updated: true }) } as unknown as Response,
    { messageId: req.params.id }
  );
  return res;
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const { ticket } = await loadMessage(actor, req.params.id);
  await assertCanSend(actor, ticket);
  await assertUnofficial(ticket);
  await delegate(
    MessageController.remove,
    req,
    { send: () => res.json({ deleted: true }) } as unknown as Response,
    { messageId: req.params.id }
  );
  return res;
};

export const forward = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const { message, ticket } = await loadMessage(actor, req.params.id);
  await assertCanSeeTicket(actor, ticket);
  await assertUnofficial(ticket);
  const { contactId, queueId } = req.body || {};
  if (!Number.isSafeInteger(Number(contactId)) || Number(contactId) <= 0) {
    throw new AppError("ERR_CONTACT_NOT_FOUND", 404);
  }
  if (queueId && !isAdminActor(actor)) {
    const scope = await loadActorScope(actor);
    if (!scope.queueIds.includes(Number(queueId))) {
      throw new AppError("ERR_NO_PERMISSION", 403);
    }
  }
  assertUnofficialSendBudget(req);
  req.body = {
    contactId: Number(contactId),
    ticketId: ticket.id,
    messageId: message.id,
    queueId: queueId ? Number(queueId) : undefined
  };
  await delegate(MessageController.forward, req, {
    send: () => res.status(201).json({ forwarded: true })
  } as unknown as Response);
  return res;
};
