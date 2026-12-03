import { Request, Response } from "express";
import fs from "fs";
import AppError from "../../errors/AppError";
import Schedule from "../../models/Schedule";
import Whatsapp from "../../models/Whatsapp";
import * as ScheduleController from "../ScheduleController";
import { assertScheduleProvider } from "../../services/ScheduleServices/assertScheduleProvider";
import {
  ApiActor,
  isAdminActor
} from "../../services/ApiKeyServices/ticketAccess";
import { unofficialScheduleLimiter } from "../../services/ApiKeyServices/rateLimiter";
import { actorOf, delegate, parseId } from "./helpers";

// Um agendamento pode ter muitos destinatarios; a fila de envio ja aplica a
// cadencia configurada (CampaignSettings). Aqui limitamos tambem o tamanho
// da audiencia e o ritmo de criacao por chave.
const MAX_CONTACTS_PER_SCHEDULE = 500;

const cleanupFile = (req: Request): void => {
  if (req.file?.path && fs.existsSync(req.file.path)) {
    fs.unlinkSync(req.file.path);
  }
};

// Agendamento so existe no transporte nao oficial.
export const assertUnofficialCompany = async (
  companyId: number
): Promise<void> => {
  await assertScheduleProvider(companyId);
  const official = await Whatsapp.count({
    where: { companyId, apiMode: "official" }
  });
  if (official) {
    throw new AppError("ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED", 400);
  }
};

const payloadOf = (req: Request): Record<string, unknown> => {
  if (typeof req.body?.payload === "string") {
    try {
      return JSON.parse(req.body.payload);
    } catch {
      throw new AppError("ERR_SCHEDULE_INVALID_PAYLOAD", 400);
    }
  }
  return req.body || {};
};

const assertCadence = (req: Request): void => {
  const payload = payloadOf(req);
  const ids = Array.isArray(payload.contactIds) ? payload.contactIds : [];
  if (ids.length > MAX_CONTACTS_PER_SCHEDULE) {
    throw new AppError("ERR_SCHEDULE_TOO_MANY_CONTACTS", 400);
  }
  if (payload.userId !== undefined || payload.companyId !== undefined) {
    throw new AppError("ERR_UNKNOWN_FIELD", 400);
  }
  const result = unofficialScheduleLimiter.hit(`schedule:${req.apiKey.id}`);
  if (!result.allowed) throw new AppError("ERR_API_RATE_LIMIT", 429);
};

// `user` so enxerga e altera os proprios agendamentos.
export const assertScheduleAccess = async (
  actor: ApiActor,
  rawId: unknown
): Promise<number> => {
  const id = parseId(rawId, "ERR_NO_SCHEDULE_FOUND");
  const schedule = await Schedule.findOne({
    where: { id, companyId: actor.companyId },
    attributes: ["id", "userId"]
  });
  if (!schedule) throw new AppError("ERR_NO_SCHEDULE_FOUND", 404);
  if (!isAdminActor(actor) && Number(schedule.userId) !== actor.userId) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  return id;
};

const loadSchedule = (req: Request): Promise<number> =>
  assertScheduleAccess(actorOf(req), req.params.id);

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const query = { ...(req.query as Record<string, unknown>) };
  delete query.companyId;
  if (!isAdminActor(actor)) query.userId = String(actor.userId);
  Object.defineProperty(req, "query", { value: query, writable: true });
  return ScheduleController.index(req, res);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const id = await loadSchedule(req);
  return delegate(ScheduleController.show, req, res, {
    scheduleId: String(id)
  }) as Promise<Response>;
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  try {
    const actor = actorOf(req);
    await assertUnofficialCompany(actor.companyId);
    assertCadence(req);
  } catch (error) {
    cleanupFile(req);
    throw error;
  }
  return ScheduleController.store(req, res);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  let id: number;
  try {
    const actor = actorOf(req);
    id = await loadSchedule(req);
    await assertUnofficialCompany(actor.companyId);
    assertCadence(req);
  } catch (error) {
    cleanupFile(req);
    throw error;
  }
  return delegate(ScheduleController.update, req, res, {
    scheduleId: String(id)
  }) as Promise<Response>;
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const id = await loadSchedule(req);
  return delegate(ScheduleController.remove, req, res, {
    scheduleId: String(id)
  }) as Promise<Response>;
};
