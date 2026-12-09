import { Request, Response } from "express";
import fs from "fs";
import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import { getIO } from "../../libs/socket";
import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import User from "../../models/User";
import * as ChatController from "../ChatController";
import CreateService from "../../services/ChatService/CreateService";
import FindMessages from "../../services/ChatService/FindMessages";
import ListService from "../../services/ChatService/ListService";
import { actorOf, delegate, parseId } from "./helpers";

const MAX_MEMBERS = 100;
const MAX_MESSAGE_LENGTH = 4096;

// Chat interno: so da propria empresa e so para quem e membro.
const loadMemberChat = async (
  req: Request
): Promise<{ chat: Chat; userId: number }> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_CHAT_NOT_FOUND");
  const chat = await Chat.findOne({
    where: { id, companyId: actor.companyId }
  });
  if (!chat) throw new AppError("ERR_CHAT_NOT_FOUND", 404);
  const member = await ChatUser.count({
    where: { chatId: chat.id, userId: actor.userId }
  });
  if (!member) throw new AppError("ERR_FORBIDDEN", 403);
  return { chat, userId: actor.userId };
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const { records, count, hasMore } = await ListService({
    ownerId: actor.userId,
    pageNumber:
      typeof req.query.pageNumber === "string" ? req.query.pageNumber : "1",
    searchParam:
      typeof req.query.searchParam === "string" ? req.query.searchParam : ""
  });
  const own = records.filter(chat => chat.companyId === actor.companyId);
  return res.json({
    chats: own,
    count: own.length === records.length ? count : own.length,
    hasMore
  });
};

export const contacts = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const users = await User.findAll({
    where: { companyId: actor.companyId, id: { [Op.ne]: actor.userId } },
    attributes: ["id", "name", "email", "profilePicUrl"],
    order: [["name", "ASC"]]
  });
  return res.json({
    contacts: users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      profilePicUrl: user.profilePicUrl
    }))
  });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const { title, users } = req.body || {};
  if (typeof title !== "string" || !title.trim() || title.length > 255) {
    throw new AppError("ERR_CHAT_INVALID_TITLE", 400);
  }
  if (!Array.isArray(users) || !users.length || users.length > MAX_MEMBERS) {
    throw new AppError("ERR_CHAT_INVALID_USERS", 400);
  }
  const ids = Array.from(
    new Set(
      users.map((user: unknown) =>
        Number(
          typeof user === "object" && user !== null
            ? (user as { id?: unknown }).id
            : user
        )
      )
    )
  ).filter(id => id !== actor.userId);
  if (!ids.length || ids.some(id => !Number.isSafeInteger(id) || id <= 0)) {
    throw new AppError("ERR_CHAT_INVALID_USERS", 400);
  }
  // Todos os membros precisam ser da mesma empresa da chave.
  const sameCompany = await User.count({
    where: { id: { [Op.in]: ids }, companyId: actor.companyId }
  });
  if (sameCompany !== ids.length) {
    throw new AppError("ERR_CHAT_INVALID_USERS", 403);
  }

  const record = await CreateService({
    title: title.trim(),
    users: ids.map(id => ({ id })),
    ownerId: actor.userId,
    companyId: actor.companyId
  });

  const io = getIO();
  record.users.forEach(user => {
    io.to(`user-${user.userId}`).emit(
      `company-${actor.companyId}-chat-user-${user.userId}`,
      {
        action: "create",
        record
      }
    );
  });

  return res.status(201).json(record);
};

export const messages = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { chat, userId } = await loadMemberChat(req);
  const { records, count, hasMore } = await FindMessages({
    chatId: String(chat.id),
    ownerId: userId,
    pageNumber:
      typeof req.query.pageNumber === "string" ? req.query.pageNumber : "1"
  });
  return res.json({ messages: records, count, hasMore });
};

export const storeMessage = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { chat } = await loadMemberChat(req);
    const files = (req.files as Express.Multer.File[]) || [];
    const message =
      typeof req.body?.message === "string" ? req.body.message : "";
    if (!files.length && !message.trim()) {
      throw new AppError("ERR_MESSAGE_BODY_REQUIRED", 400);
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      throw new AppError("ERR_MESSAGE_BODY_TOO_LONG", 400);
    }
    req.body = { message };
    if (!files.length) req.files = undefined;
    await delegate(
      ChatController.saveMessage,
      req,
      {
        json: (payload: unknown) => res.status(201).json(payload)
      } as unknown as Response,
      { id: String(chat.id) }
    );
    return res;
  } catch (error) {
    ((req.files as Express.Multer.File[]) || []).forEach(file => {
      if (file?.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
    });
    throw error;
  }
};
