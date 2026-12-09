import { Request, Response } from "express";
import { getIO } from "../libs/socket";

import AppError from "../errors/AppError";

import CreateUserService from "../services/UserServices/CreateUserService";
import ListUsersService from "../services/UserServices/ListUsersService";
import UpdateUserService from "../services/UserServices/UpdateUserService";
import ShowUserService from "../services/UserServices/ShowUserService";
import DeleteUserService from "../services/UserServices/DeleteUserService";
import SimpleListService from "../services/UserServices/SimpleListService";
import User from "../models/User";
import Contact from "../models/Contact";
import { isPlatformSuper } from "../helpers/platformSuper";

// Campos lidos pelos listeners de company-X-user no frontend.
type CompanyUserEventSource = {
  id: number;
  name: string;
  email: string;
  profile: string;
  visibleScreens: string[] | null;
  profilePicUrl?: string | null;
  super?: boolean;
  companyId?: number;
  groupAccessIds?: number[] | null;
  queues?: { id: number; name: string; color: string }[];
};

const companyUserEvent = (user: CompanyUserEventSource) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  profile: user.profile,
  profilePicUrl: user.profilePicUrl,
  super: user.super,
  companyId: user.companyId,
  visibleScreens: user.visibleScreens,
  groupAccessIds: user.groupAccessIds,
  queues: (user.queues || []).map(queue => ({
    id: queue.id,
    name: queue.name,
    color: queue.color
  }))
});

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

type ListQueryParams = {
  companyId: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;
  const { companyId, profile } = req.user;

  const { users, count, hasMore } = await ListUsersService({
    searchParam,
    pageNumber,
    companyId,
    profile
  });

  return res.json({ users, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const {
    email,
    password,
    name,
    profile,
    companyId: bodyCompanyId,
    queueIds,
    visibleScreens,
    groupAccessIds
  } = req.body;
  let userCompanyId: number | null = null;

  let requestUser: User = null;

  if (req.user !== undefined) {
    const { companyId: cId } = req.user;
    userCompanyId = cId;
    requestUser = await User.findByPk(req.user.id);
  }

  const newUserCompanyId = bodyCompanyId || userCompanyId;

  if (req.user?.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  } else if (
    newUserCompanyId !== req.user?.companyId &&
    !isPlatformSuper(requestUser)
  ) {
    throw new AppError("ERR_NO_SUPER", 403);
  }

  const user = await CreateUserService({
    email,
    password,
    name,
    profile,
    companyId: newUserCompanyId,
    queueIds,
    visibleScreens,
    groupAccessIds
  });

  const io = getIO();
  io.to(`company-${userCompanyId}-mainchannel`).emit(
    `company-${userCompanyId}-user`,
    {
      action: "create",
      user: companyUserEvent(user)
    }
  );

  return res.status(200).json(user);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { userId } = req.params;

  const user = await ShowUserService(userId, req.user.id);

  return res.status(200).json(user);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id: requestUserId, companyId } = req.user;
  const { userId } = req.params;
  const userData = req.body;

  const user = await UpdateUserService({
    userData,
    userId,
    requestUserId: +requestUserId
  });

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(`company-${companyId}-user`, {
    action: "update",
    user: companyUserEvent(user)
  });
  io.to(`user-${user.id}`).emit("groupAccessChanged");

  return res.status(200).json(user);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { userId } = req.params;
  const { companyId } = req.user;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  if (Number(userId) === 1) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  await DeleteUserService(userId, req.user.id);

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(`company-${companyId}-user`, {
    action: "delete",
    userId
  });

  return res.status(200).json({ message: "User deleted" });
};

export const list = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.query;
  const { companyId: userCompanyId } = req.user;

  if (!req.user.isSuper && companyId && +companyId !== userCompanyId) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }

  const users = await SimpleListService({
    companyId: companyId ? +companyId : userCompanyId
  });

  return res.status(200).json(users);
};

export const groupOptions = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const requestUser = await User.findOne({
    where: { id: req.user.id, companyId: req.user.companyId },
    attributes: ["profile", "super", "companyId"]
  });
  if (requestUser?.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const requestedCompanyId = Number(req.query.companyId || req.user.companyId);
  if (
    !Number.isSafeInteger(requestedCompanyId) ||
    (requestedCompanyId !== req.user.companyId && !isPlatformSuper(requestUser))
  ) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const groups = await Contact.findAll({
    where: {
      companyId: requestedCompanyId,
      isGroup: true,
      groupMode: "conversation"
    },
    attributes: ["id", "name"],
    order: [["name", "ASC"]]
  });
  return res.json(groups);
};
