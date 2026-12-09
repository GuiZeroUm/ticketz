import { Request, Response } from "express";
import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import sanitizeWhatsapp from "../../helpers/sanitizeWhatsapp";
import Queue from "../../models/Queue";
import Whatsapp from "../../models/Whatsapp";
import ListWhatsAppsService from "../../services/WhatsappService/ListWhatsAppsService";
import ShowWhatsAppService from "../../services/WhatsappService/ShowWhatsAppService";
import UpdateWhatsAppService from "../../services/WhatsappService/UpdateWhatsAppService";
import { sendWhatsappUpdate } from "../../services/WhatsappService/SocketSendWhatsappUpdate";
import {
  assertWhatsappAllowed,
  isWhatsappAllowed
} from "../../services/ApiKeyServices/ticketAccess";
import { actorOf, parseId, parseIdList, pick } from "./helpers";

// Nunca expoe session, QR de pareamento, tokens ou segredos Meta.
const WRITABLE = [
  "name",
  "isDefault",
  "greetingMessage",
  "complationMessage",
  "outOfHoursMessage",
  "ratingMessage",
  "transferMessage",
  "language",
  "queueIds"
] as const;

const load = async (req: Request): Promise<Whatsapp> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_NO_WAPP_FOUND");
  const exists = await Whatsapp.count({
    where: { id, companyId: actor.companyId }
  });
  if (!exists) throw new AppError("ERR_NO_WAPP_FOUND", 404);
  assertWhatsappAllowed(actor, id);
  return ShowWhatsAppService(id, { hideSession: true });
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const list = await ListWhatsAppsService({ companyId: actor.companyId });
  return res.json({
    whatsapps: list
      .filter(item => isWhatsappAllowed(actor, Number(item.id)))
      .map(item => sanitizeWhatsapp(item, { keepQrcode: false }))
  });
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const whatsapp = await load(req);
  return res.json(sanitizeWhatsapp(whatsapp, { keepQrcode: false }));
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const current = await load(req);
  const data = pick(req.body, WRITABLE) as Record<string, unknown>;
  if (data.queueIds !== undefined) {
    const queueIds = parseIdList(data.queueIds);
    const owned = queueIds.length
      ? await Queue.count({
          where: { id: { [Op.in]: queueIds }, companyId: actor.companyId }
        })
      : 0;
    if (owned !== queueIds.length) {
      throw new AppError("ERR_QUEUE_NOT_FOUND", 404);
    }
    data.queueIds = queueIds;
  }
  const { whatsapp, oldDefaultWhatsapp } = await UpdateWhatsAppService({
    whatsappData: data,
    whatsappId: String(current.id),
    companyId: actor.companyId
  });
  sendWhatsappUpdate(whatsapp);
  if (oldDefaultWhatsapp) sendWhatsappUpdate(oldDefaultWhatsapp);
  return res.json(sanitizeWhatsapp(whatsapp, { keepQrcode: false }));
};
