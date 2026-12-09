import { Request, Response } from "express";
import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import { getIO } from "../../libs/socket";
import Queue from "../../models/Queue";
import User from "../../models/User";
import CreateUserService from "../../services/UserServices/CreateUserService";
import DeleteUserService from "../../services/UserServices/DeleteUserService";
import UpdateUserService from "../../services/UserServices/UpdateUserService";
import { actorOf, assertKnownFields, parseId, parseIdList } from "./helpers";

const PROFILES = ["admin", "user"];
const CREATE_FIELDS = [
  "name",
  "email",
  "password",
  "profile",
  "queueIds",
  "visibleScreens",
  "groupAccessIds"
];
const UPDATE_FIELDS = CREATE_FIELDS;
const PAGE_SIZE = 50;

// Nunca devolve passwordHash, tokenVersion nem a flag super.
const serializeUser = (user: User) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  profile: user.profile,
  companyId: user.companyId,
  profilePicUrl: user.profilePicUrl,
  visibleScreens: user.visibleScreens ?? null,
  groupAccessIds: user.groupAccessIds ?? null,
  queues: (user.queues || []).map(queue => ({
    id: queue.id,
    name: queue.name,
    color: queue.color
  })),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

const SAFE_ATTRIBUTES = [
  "id",
  "name",
  "email",
  "profile",
  "companyId",
  "profilePicUrl",
  "visibleScreens",
  "groupAccessIds",
  "super",
  "createdAt",
  "updatedAt"
];

const queueInclude = {
  model: Queue,
  as: "queues",
  attributes: ["id", "name", "color"]
};

// `super` nunca e escrito pela API: o campo e rejeitado como desconhecido.
const validateBody = (
  body: Record<string, unknown>,
  fields: string[]
): Record<string, unknown> => {
  if (Object.prototype.hasOwnProperty.call(body, "super")) {
    throw new AppError("ERR_UNKNOWN_FIELD", 400);
  }
  // companyId da propria empresa e tolerado (a de outra empresa ja foi
  // rejeitada no middleware) e descartado.
  const rest = { ...body };
  delete rest.companyId;
  assertKnownFields(rest, fields);
  if (
    rest.profile !== undefined &&
    !PROFILES.includes(rest.profile as string)
  ) {
    throw new AppError("ERR_INVALID_PROFILE", 400);
  }
  return rest;
};

const assertQueues = async (
  value: unknown,
  companyId: number
): Promise<number[] | undefined> => {
  if (value === undefined) return undefined;
  const ids = parseIdList(value);
  if (!ids.length) return [];
  const owned = await Queue.count({
    where: { id: { [Op.in]: ids }, companyId }
  });
  if (owned !== ids.length) throw new AppError("ERR_QUEUE_NOT_FOUND", 404);
  return ids;
};

// Usuario super ou o usuario 1 nunca sao alterados nem excluidos pela API.
const loadTarget = async (req: Request): Promise<User> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_NO_USER_FOUND");
  const user = await User.findOne({
    where: { id, companyId: actor.companyId },
    attributes: SAFE_ATTRIBUTES,
    include: [queueInclude]
  });
  if (!user) throw new AppError("ERR_NO_USER_FOUND", 404);
  return user;
};

const assertMutable = (user: User): void => {
  if (user.super || user.id === 1) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const page = Math.max(1, Number(req.query.pageNumber) || 1);
  const search =
    typeof req.query.searchParam === "string"
      ? req.query.searchParam.trim().toLowerCase()
      : "";
  const where: Record<string | symbol, unknown> = {
    companyId: actor.companyId,
    super: { [Op.not]: true }
  };
  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } }
    ];
  }
  const { rows, count } = await User.findAndCountAll({
    where,
    attributes: SAFE_ATTRIBUTES,
    include: [queueInclude],
    distinct: true,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
    order: [["name", "ASC"]]
  });
  return res.json({
    users: rows.map(serializeUser),
    count,
    hasMore: count > page * PAGE_SIZE
  });
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const user = await loadTarget(req);
  if (user.super) throw new AppError("ERR_NO_USER_FOUND", 404);
  return res.json(serializeUser(user));
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const body = validateBody(req.body || {}, CREATE_FIELDS);
  if (!body.profile) throw new AppError("ERR_INVALID_PROFILE", 400);
  const queueIds = await assertQueues(body.queueIds, actor.companyId);
  const created = await CreateUserService({
    name: body.name as string,
    email: body.email as string,
    password: body.password as string,
    profile: body.profile as string,
    companyId: actor.companyId,
    queueIds: queueIds || [],
    visibleScreens: body.visibleScreens as string[] | null,
    groupAccessIds: body.groupAccessIds as number[] | null
  });
  const user = await User.findByPk(created.id, {
    attributes: SAFE_ATTRIBUTES,
    include: [queueInclude]
  });
  getIO()
    .to(`company-${actor.companyId}-mainchannel`)
    .emit(`company-${actor.companyId}-user`, {
      action: "create",
      user: serializeUser(user)
    });
  return res.status(201).json(serializeUser(user));
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const target = await loadTarget(req);
  assertMutable(target);
  const body = validateBody(req.body || {}, UPDATE_FIELDS);
  const queueIds = await assertQueues(body.queueIds, actor.companyId);
  await UpdateUserService({
    userData: {
      name: body.name as string,
      email: body.email as string,
      password: body.password as string,
      profile: body.profile as string,
      // O service substitui as filas: sem queueIds, preserva as atuais.
      queueIds: queueIds ?? (target.queues || []).map(queue => queue.id),
      visibleScreens: body.visibleScreens as string[] | null | undefined,
      groupAccessIds: body.groupAccessIds as number[] | null | undefined
    },
    userId: target.id,
    requestUserId: actor.userId
  });
  const user = await User.findByPk(target.id, {
    attributes: SAFE_ATTRIBUTES,
    include: [queueInclude]
  });
  getIO()
    .to(`company-${actor.companyId}-mainchannel`)
    .emit(`company-${actor.companyId}-user`, {
      action: "update",
      user: serializeUser(user)
    });
  return res.json(serializeUser(user));
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const target = await loadTarget(req);
  assertMutable(target);
  if (target.id === actor.userId) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  await DeleteUserService(target.id, actor.userId);
  getIO()
    .to(`company-${actor.companyId}-mainchannel`)
    .emit(`company-${actor.companyId}-user`, {
      action: "delete",
      userId: target.id
    });
  return res.json({ deleted: true, id: target.id });
};
