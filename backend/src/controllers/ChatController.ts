import { Request, Response } from "express";
import { promises as fs } from "fs";
import { getIO } from "../libs/socket";

import CreateService from "../services/ChatService/CreateService";
import ListService from "../services/ChatService/ListService";
import ShowFromUuidService from "../services/ChatService/ShowFromUuidService";
import DeleteService from "../services/ChatService/DeleteService";
import FindMessages from "../services/ChatService/FindMessages";
import UpdateService from "../services/ChatService/UpdateService";
import FindOrCreateDirectChatService from "../services/ChatService/FindOrCreateDirectChatService";
import ListChatContactsService from "../services/ChatService/ListChatContactsService";
import {
  actorFromRequestUser,
  assertCanManageChat,
  assertChatMember,
  assertCompanyUsers,
  chatMemberIds,
  findCompanyChat,
  isChatMember,
  userRooms
} from "../services/ChatService/ChatAccess";

import AppError from "../errors/AppError";
import Chat from "../models/Chat";
import CreateMessageService from "../services/ChatService/CreateMessageService";
import User from "../models/User";
import ChatUser from "../models/ChatUser";
import { logger } from "../utils/logger";

type IndexQuery = {
  pageNumber: string;
  searchParam?: string;
  companyId: string | number;
  ownerId?: number;
};

type StoreData = {
  users: { id: number; name?: string }[];
  title: string;
};

const PUBLIC_USER_ATTRIBUTES = ["id", "name", "profilePicUrl"];

// Todos os eventos do chat interno sao entregues apenas nas salas pessoais
// (`user-<id>`) dos membros envolvidos; nunca em broadcast global.
const emitToUsers = (
  userIds: number[],
  event: string,
  payload: Record<string, unknown>
): void => {
  const rooms = userRooms(userIds);
  if (!rooms.length) return;
  getIO().to(rooms).emit(event, payload);
};

// Cada usuario recebe o evento no proprio canal `company-X-chat-user-<id>`.
const emitPerUser = (
  companyId: number,
  userIds: number[],
  payload: Record<string, unknown>
): void => {
  const io = getIO();
  [...new Set(userIds)].forEach(userId => {
    io.to(`user-${userId}`).emit(
      `company-${companyId}-chat-user-${userId}`,
      payload
    );
  });
};

const loadChatWithMembers = (chatId: number) =>
  Chat.findByPk(chatId, {
    include: [
      { model: User, as: "owner", attributes: PUBLIC_USER_ATTRIBUTES },
      { model: ChatUser, as: "users" }
    ]
  });

const discardUploads = async (medias?: Express.Multer.File[]) => {
  if (!medias?.length) return;
  await Promise.all(
    medias.map(media =>
      media.path
        ? fs.unlink(media.path).catch(error => {
            logger.warn(
              { error, path: media.path },
              "Failed to discard chat upload"
            );
          })
        : null
    )
  );
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { pageNumber, searchParam } = req.query as unknown as IndexQuery;
  const ownerId = +req.user.id;

  const { records, count, hasMore } = await ListService({
    ownerId,
    pageNumber,
    searchParam
  });

  return res.json({ records, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const ownerId = +req.user.id;
  const data = req.body as StoreData;

  if (Array.isArray(data.users)) {
    await assertCompanyUsers(
      data.users.map(user => user?.id),
      companyId
    );
  }

  const record = await CreateService({
    ...data,
    ownerId,
    companyId
  });

  emitPerUser(
    companyId,
    record.users.map(user => user.userId),
    { action: "create", record }
  );

  return res.status(200).json(record);
};

export const contacts = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const records = await ListChatContactsService({
    companyId: req.user.companyId,
    userId: +req.user.id
  });
  return res.status(200).json(records);
};

export const direct = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { companyId } = req.user;
  const { chat, created } = await FindOrCreateDirectChatService({
    companyId,
    userId: +req.user.id,
    targetUserId: req.body?.userId
  });

  if (created) {
    emitPerUser(
      companyId,
      chat.users.map(user => user.userId),
      { action: "create", record: chat }
    );
  }

  return res.status(created ? 201 : 200).json(chat);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { companyId } = req.user;
  const actor = actorFromRequestUser(req.user);
  const { id } = req.params;
  const { title, users } = req.body || {};

  const chat = await findCompanyChat(id, companyId);
  assertCanManageChat(chat, actor);

  if (Array.isArray(users)) {
    await assertCompanyUsers(
      users.map(user => user?.id),
      companyId
    );
  }

  const previousMembers = await chatMemberIds(chat.id);

  const record = await UpdateService({ id: chat.id, title, users });

  const currentMembers = record.users.map(user => user.userId);
  emitPerUser(companyId, currentMembers, { action: "update", record });

  const removed = previousMembers.filter(
    userId => !currentMembers.includes(userId)
  );
  emitPerUser(companyId, removed, { action: "delete", id: chat.id });

  return res.status(200).json(record);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { id } = req.params;

  const record = await ShowFromUuidService(id);

  if (record.companyId !== req.user.companyId) {
    throw new AppError("ERR_NO_CHAT_FOUND", 404);
  }
  if (!(await isChatMember(record.id, +req.user.id))) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }
  return res.status(200).json(record);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id } = req.params;
  const { companyId } = req.user;
  const actor = actorFromRequestUser(req.user);

  const chat = await findCompanyChat(id, companyId);
  assertCanManageChat(chat, actor);

  const members = await chatMemberIds(chat.id);

  await DeleteService(String(chat.id));

  emitToUsers(members, `company-${companyId}-chat`, {
    action: "delete",
    id: chat.id
  });

  return res.status(200).json({ message: "Chat deleted" });
};

export const saveMessage = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const medias = req.files as Express.Multer.File[];
  const { companyId } = req.user;
  const { message } = req.body;
  const { id } = req.params;
  const senderId = +req.user.id;

  // Autoriza antes de gravar qualquer coisa. Se o multer ja salvou arquivos,
  // eles sao descartados quando o acesso e negado.
  let chatId: number;
  try {
    const target = await findCompanyChat(id, companyId);
    await assertChatMember(target.id, senderId);
    chatId = target.id;
  } catch (error) {
    await discardUploads(medias);
    throw error;
  }

  let newMessage = null;
  const novasMensagens = [];

  if (medias?.length) {
    await Promise.all(
      medias.map(async (media: Express.Multer.File) => {
        newMessage = await CreateMessageService({
          chatId,
          senderId,
          message: typeof message === "string" ? message.trim() : "",
          mediaPath: media.filename,
          mediaName: media.originalname,
          mediaType: media.mimetype.split("/")[0]
        });
        novasMensagens.push(newMessage);
      })
    );
  } else {
    newMessage = await CreateMessageService({
      chatId,
      senderId,
      message
    });
    novasMensagens.push(newMessage);
  }

  const chat = await loadChatWithMembers(chatId);
  const members = chat.users.map(user => user.userId);

  novasMensagens
    .sort((a, b) => a.id - b.id)
    .forEach(mensagem => {
      emitToUsers(members, `company-${companyId}-chat-${chatId}`, {
        action: "new-message",
        newMessage: mensagem,
        chat
      });

      emitToUsers(members, `company-${companyId}-chat`, {
        action: "new-message",
        newMessage: mensagem,
        chat
      });
    });
  return res.json(newMessage);
};

export const checkAsRead = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { companyId } = req.user;
  const userId = +req.user.id;
  const { id } = req.params;

  const target = await findCompanyChat(id, companyId);

  // Sempre marca como lida a participacao do proprio usuario autenticado.
  const chatUser = await ChatUser.findOne({
    where: { chatId: target.id, userId }
  });
  if (!chatUser) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }
  await chatUser.update({ unreads: 0 });

  const chat = await loadChatWithMembers(target.id);
  const members = chat.users.map(user => user.userId);

  emitToUsers(members, `company-${companyId}-chat-${target.id}`, {
    action: "update",
    chat
  });

  emitToUsers(members, `company-${companyId}-chat`, {
    action: "update",
    chat
  });

  return res.json(chat);
};

export const messages = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { pageNumber } = req.query as unknown as IndexQuery;
  const { id } = req.params;
  const userId = +req.user.id;

  const chat = await findCompanyChat(id, req.user.companyId);
  await assertChatMember(chat.id, userId);

  const { records, count, hasMore } = await FindMessages({
    chatId: String(chat.id),
    ownerId: userId,
    pageNumber
  });

  return res.json({ records, count, hasMore });
};
