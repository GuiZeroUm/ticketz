import { Request, Response } from "express";
import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import { getIO } from "../../libs/socket";
import Queue from "../../models/Queue";
import QueueOption from "../../models/QueueOption";
import Whatsapp from "../../models/Whatsapp";
import CreateQueueService from "../../services/QueueService/CreateQueueService";
import DeleteQueueService from "../../services/QueueService/DeleteQueueService";
import ListQueuesService from "../../services/QueueService/ListQueuesService";
import ShowQueueService from "../../services/QueueService/ShowQueueService";
import UpdateQueueService from "../../services/QueueService/UpdateQueueService";
import CreateOptionService from "../../services/QueueOptionService/CreateService";
import DeleteOptionService from "../../services/QueueOptionService/DeleteService";
import ListOptionService from "../../services/QueueOptionService/ListService";
import UpdateOptionService from "../../services/QueueOptionService/UpdateService";
import carregarFluxo from "../../services/QueueFlowService/carregarFluxo";
import publicarFluxo from "../../services/QueueFlowService/publicarFluxo";
import { actorOf, parseId, parseIdList, pick } from "./helpers";

const QUEUE_FIELDS = [
  "name",
  "color",
  "greetingMessage",
  "outOfHoursMessage",
  "schedules",
  "whatsappIds"
] as const;

const OPTION_FIELDS = [
  "title",
  "message",
  "parentId",
  "forwardQueueId",
  "exitChatbot",
  "isActive"
] as const;

const emitQueue = (companyId: number, payload: Record<string, unknown>) =>
  getIO().emit(`company-${companyId}-queue`, payload);

const loadQueue = async (req: Request): Promise<Queue> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_QUEUE_NOT_FOUND");
  const queue = await Queue.findOne({
    where: { id, companyId: actor.companyId }
  });
  if (!queue) throw new AppError("ERR_QUEUE_NOT_FOUND", 404);
  return queue;
};

const assertWhatsappIds = async (
  value: unknown,
  companyId: number
): Promise<number[] | undefined> => {
  if (value === undefined) return undefined;
  const ids = parseIdList(value);
  if (!ids.length) return [];
  const owned = await Whatsapp.count({
    where: { id: { [Op.in]: ids }, companyId }
  });
  if (owned !== ids.length) throw new AppError("ERR_WAPP_NOT_FOUND", 404);
  return ids;
};

const assertForwardQueue = async (
  value: unknown,
  companyId: number
): Promise<number | null | undefined> => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const id = parseId(value, "ERR_QUEUE_NOT_FOUND");
  const exists = await Queue.count({ where: { id, companyId } });
  if (!exists) throw new AppError("ERR_QUEUE_NOT_FOUND", 404);
  return id;
};

// Opcao so vale se pertencer a arvore da fila da URL.
const loadOption = async (
  queue: Queue,
  rawId: unknown
): Promise<QueueOption> => {
  const id = parseId(rawId, "ERR_QUEUE_OPTION_NOT_FOUND");
  const option = await QueueOption.findOne(
    QueueOption.withTopParentQueue({ where: { id } })
  );
  const topQueueId = option?.queueId ?? option?.topParentQueueId;
  if (!option || Number(topQueueId) !== queue.id) {
    throw new AppError("ERR_QUEUE_OPTION_NOT_FOUND", 404);
  }
  return option;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const queues = await ListQueuesService({ companyId: actor.companyId });
  return res.json({ queues });
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const queue = await loadQueue(req);
  return res.json(await ShowQueueService(queue.id, queue.companyId));
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const data = pick(req.body, QUEUE_FIELDS) as Record<string, unknown>;
  const whatsappIds = await assertWhatsappIds(
    data.whatsappIds,
    actor.companyId
  );
  const queue = await CreateQueueService({
    name: data.name as string,
    color: data.color as string,
    greetingMessage: data.greetingMessage as string,
    outOfHoursMessage: data.outOfHoursMessage as string,
    schedules: data.schedules as unknown[],
    whatsappIds,
    companyId: actor.companyId
  });
  emitQueue(actor.companyId, { action: "update", queue });
  return res.status(201).json(queue);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const current = await loadQueue(req);
  const data = pick(req.body, QUEUE_FIELDS) as Record<string, unknown>;
  if (data.whatsappIds !== undefined) {
    data.whatsappIds = await assertWhatsappIds(
      data.whatsappIds,
      current.companyId
    );
  }
  const queue = await UpdateQueueService(current.id, data, current.companyId);
  emitQueue(current.companyId, { action: "update", queue });
  return res.json(queue);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const queue = await loadQueue(req);
  await DeleteQueueService(queue.id, queue.companyId);
  emitQueue(queue.companyId, { action: "delete", queueId: queue.id });
  return res.json({ deleted: true, id: queue.id });
};

export const options = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const queue = await loadQueue(req);
  let parentId = -1;
  if (req.query.parentId !== undefined && req.query.parentId !== "") {
    const parent = await loadOption(queue, req.query.parentId);
    parentId = parent.id;
  }
  const list = await ListOptionService({
    queueId: parentId === -1 ? queue.id : undefined,
    queueOptionId: undefined,
    parentId
  });
  return res.json({ options: list });
};

export const storeOption = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const queue = await loadQueue(req);
  const data = pick(req.body, OPTION_FIELDS) as Record<string, unknown>;
  if (typeof data.title !== "string" || !data.title.trim()) {
    throw new AppError("ERR_QUEUE_OPTION_INVALID_TITLE", 400);
  }
  const parentId =
    data.parentId === undefined || data.parentId === null
      ? null
      : (await loadOption(queue, data.parentId)).id;
  const forwardQueueId = await assertForwardQueue(
    data.forwardQueueId,
    queue.companyId
  );
  const option = await CreateOptionService({
    queueId: queue.id,
    title: data.title.trim(),
    message: data.message as string,
    parentId,
    forwardQueueId: forwardQueueId ?? undefined,
    exitChatbot: data.exitChatbot as boolean,
    isActive: data.isActive as boolean
  });
  return res.status(201).json(option);
};

export const updateOption = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const queue = await loadQueue(req);
  const option = await loadOption(queue, req.params.optionId);
  const data = pick(req.body, OPTION_FIELDS) as Record<string, unknown>;
  if (data.parentId !== undefined && data.parentId !== null) {
    const parent = await loadOption(queue, data.parentId);
    if (parent.id === option.id) {
      throw new AppError("ERR_QUEUE_OPTION_INVALID_PARENT", 400);
    }
    data.parentId = parent.id;
  }
  if (data.forwardQueueId !== undefined) {
    data.forwardQueueId = await assertForwardQueue(
      data.forwardQueueId,
      queue.companyId
    );
  }
  const updated = await UpdateOptionService(option.id, {
    ...data,
    queueId: queue.id
  });
  return res.json(updated);
};

export const removeOption = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const queue = await loadQueue(req);
  const option = await loadOption(queue, req.params.optionId);
  await DeleteOptionService(option.id);
  return res.json({ deleted: true, id: option.id });
};

export const flow = async (req: Request, res: Response): Promise<Response> => {
  const queue = await loadQueue(req);
  return res.json(await carregarFluxo(queue.id, queue.companyId));
};

export const updateFlow = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const queue = await loadQueue(req);
  return res.json(await publicarFluxo(queue.id, queue.companyId, req.body));
};
