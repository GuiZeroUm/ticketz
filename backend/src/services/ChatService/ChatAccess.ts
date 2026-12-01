import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import User from "../../models/User";

export interface ChatActor {
  id: number;
  companyId: number;
  profile?: string;
}

export const actorFromRequestUser = (user: {
  id: string | number;
  companyId: number;
  profile?: string;
}): ChatActor => ({
  id: +user.id,
  companyId: user.companyId,
  profile: user.profile
});

// Carrega o chat pela chave numerica. Chat inexistente e chat de outra empresa
// recebem a mesma resposta (404) para nao revelar ids de outros tenants.
export const findCompanyChat = async (
  id: string | number,
  companyId: number
): Promise<Chat> => {
  const chatId = Number(id);
  if (!Number.isSafeInteger(chatId) || chatId <= 0) {
    throw new AppError("ERR_NO_CHAT_FOUND", 404);
  }
  const chat = await Chat.findByPk(chatId);
  if (!chat || chat.companyId !== companyId) {
    throw new AppError("ERR_NO_CHAT_FOUND", 404);
  }
  return chat;
};

export const isChatMember = async (
  chatId: number,
  userId: number
): Promise<boolean> =>
  (await ChatUser.count({ where: { chatId, userId } })) > 0;

export const assertChatMember = async (
  chatId: number,
  userId: number
): Promise<void> => {
  if (!(await isChatMember(chatId, userId))) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }
};

// Dono sempre gerencia; admin gerencia qualquer chat da propria empresa
// (a empresa ja foi validada por findCompanyChat).
export const canManageChat = (chat: Chat, actor: ChatActor): boolean =>
  chat.ownerId === actor.id || actor.profile === "admin";

export const assertCanManageChat = (chat: Chat, actor: ChatActor): void => {
  if (!canManageChat(chat, actor)) {
    throw new AppError("ERR_FORBIDDEN", 403);
  }
};

export const chatMemberIds = async (chatId: number): Promise<number[]> => {
  const members = await ChatUser.findAll({
    where: { chatId },
    attributes: ["userId"]
  });
  return members.map(member => member.userId);
};

export const userRooms = (userIds: number[]): string[] =>
  [...new Set(userIds)].map(userId => `user-${userId}`);

// Garante que todos os usuarios informados pertencem a empresa.
export const assertCompanyUsers = async (
  userIds: number[],
  companyId: number
): Promise<void> => {
  const ids = [...new Set(userIds.map(Number))];
  if (!ids.length) return;
  if (ids.some(id => !Number.isSafeInteger(id) || id <= 0)) {
    throw new AppError("ERR_INVALID_CHAT_USERS", 400);
  }
  const found = await User.count({
    where: { id: { [Op.in]: ids }, companyId }
  });
  if (found !== ids.length) {
    throw new AppError("ERR_INVALID_CHAT_USERS", 400);
  }
};
