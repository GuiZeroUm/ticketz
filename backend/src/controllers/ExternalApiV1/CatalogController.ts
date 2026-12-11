import { Request, Response } from "express";
import AppError from "../../errors/AppError";
import { emitToCompany } from "../../helpers/emitToCompany";
import { emitCompanyQuickMessage } from "../../helpers/companyQuickMessageEvent";
import QuickMessage from "../../models/QuickMessage";
import CreateTagService from "../../services/TagServices/CreateService";
import DeleteTagService from "../../services/TagServices/DeleteService";
import ListTagService from "../../services/TagServices/ListService";
import ShowTagService from "../../services/TagServices/ShowService";
import UpdateTagService from "../../services/TagServices/UpdateService";
import CreateQuickMessageService from "../../services/QuickMessageService/CreateService";
import DeleteQuickMessageService from "../../services/QuickMessageService/DeleteService";
import ListQuickMessageService from "../../services/QuickMessageService/ListService";
import UpdateQuickMessageService from "../../services/QuickMessageService/UpdateService";
import { actorOf, parseId } from "./helpers";

// Nenhuma tela escuta company-X-tag hoje; envia só os campos exibidos de uma
// etiqueta, para a sala da empresa.
const companyTagEvent = (tag: {
  id: number;
  name: string;
  color: string;
  kanban: number;
}) => ({ id: tag.id, name: tag.name, color: tag.color, kanban: tag.kanban });

const emitCompanyTag = (companyId: number, payload: Record<string, unknown>) =>
  emitToCompany(companyId, id => `company-${id}-tag`, payload);

const queryString = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;

// ---- Tags ----
export const listTags = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const result = await ListTagService({
    companyId: actor.companyId,
    searchParam: queryString(req.query.searchParam),
    pageNumber: queryString(req.query.pageNumber, "1")
  });
  return res.json(result);
};

export const showTag = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_NO_TAG_FOUND");
  return res.json(await ShowTagService(id, actor.companyId));
};

export const storeTag = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const { name, color, kanban } = req.body || {};
  const tag = await CreateTagService({
    name,
    color,
    kanban: Number(kanban) || 0,
    companyId: actor.companyId
  });
  emitCompanyTag(actor.companyId, {
    action: "create",
    tag: companyTagEvent(tag)
  });
  return res.status(201).json(tag);
};

export const updateTag = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_NO_TAG_FOUND");
  const { name, color, kanban } = req.body || {};
  const tag = await UpdateTagService({
    tagData: {
      name,
      color,
      kanban: kanban === undefined ? undefined : Number(kanban) || 0
    },
    id,
    companyId: actor.companyId
  });
  emitCompanyTag(actor.companyId, {
    action: "update",
    tag: companyTagEvent(tag)
  });
  return res.json(tag);
};

export const removeTag = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_NO_TAG_FOUND");
  await DeleteTagService(id, actor.companyId);
  emitCompanyTag(actor.companyId, {
    action: "delete",
    tagId: id
  });
  return res.json({ deleted: true, id });
};

// ---- Mensagens rapidas ----
export const listQuickMessages = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const result = await ListQuickMessageService({
    companyId: actor.companyId,
    userId: actor.userId,
    searchParam: queryString(req.query.searchParam),
    pageNumber: queryString(req.query.pageNumber, "1")
  });
  return res.json(result);
};

const loadQuickMessage = async (req: Request): Promise<QuickMessage> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_NO_QUICKMESSAGE_FOUND");
  const record = await QuickMessage.findOne({
    where: { id, companyId: actor.companyId }
  });
  if (!record) throw new AppError("ERR_NO_QUICKMESSAGE_FOUND", 404);
  return record;
};

export const showQuickMessage = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await loadQuickMessage(req));

export const storeQuickMessage = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const { shortcode, message } = req.body || {};
  const record = await CreateQuickMessageService({
    shortcode,
    message,
    companyId: actor.companyId,
    userId: actor.userId
  });
  emitCompanyQuickMessage(actor.companyId, "create", record.id);
  return res.status(201).json(record);
};

export const updateQuickMessage = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const current = await loadQuickMessage(req);
  const { shortcode, message } = req.body || {};
  const record = await UpdateQuickMessageService({
    id: current.id,
    shortcode: shortcode ?? current.shortcode,
    message: message ?? current.message,
    companyId: actor.companyId,
    userId: actor.userId
  });
  emitCompanyQuickMessage(actor.companyId, "update", record.id);
  return res.json(record);
};

export const removeQuickMessage = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const current = await loadQuickMessage(req);
  await DeleteQuickMessageService(String(current.id), actor.companyId);
  emitCompanyQuickMessage(actor.companyId, "delete", current.id);
  return res.json({ deleted: true, id: current.id });
};
