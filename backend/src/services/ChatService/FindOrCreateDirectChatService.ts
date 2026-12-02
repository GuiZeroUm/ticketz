import { UniqueConstraintError } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import User from "../../models/User";
import ShowFromUuidService from "./ShowFromUuidService";

interface Params {
  companyId: number;
  userId: number;
  targetUserId: unknown;
}

interface Result {
  chat: Chat;
  created: boolean;
}

export const directKeyFor = (a: number, b: number): string =>
  `${Math.min(a, b)}-${Math.max(a, b)}`;

const findByKey = (companyId: number, directKey: string) =>
  Chat.findOne({ where: { companyId, directKey }, attributes: ["id", "uuid"] });

// Conversa 1:1 do chat interno. A coluna directKey com indice unico
// (companyId, directKey) garante uma unica conversa por par de usuarios,
// inclusive quando duas requisicoes chegam ao mesmo tempo.
const FindOrCreateDirectChatService = async ({
  companyId,
  userId,
  targetUserId
}: Params): Promise<Result> => {
  const targetId = Number(targetUserId);
  if (!Number.isSafeInteger(targetId) || targetId <= 0) {
    throw new AppError("ERR_INVALID_CHAT_USERS", 400);
  }
  if (targetId === userId) {
    throw new AppError("ERR_DIRECT_CHAT_SELF", 400);
  }

  const [me, target] = await Promise.all([
    User.findOne({
      where: { id: userId, companyId },
      attributes: ["id", "name"]
    }),
    User.findOne({
      where: { id: targetId, companyId },
      attributes: ["id", "name"]
    })
  ]);
  if (!me || !target) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  const directKey = directKeyFor(userId, targetId);
  const existing = await findByKey(companyId, directKey);
  if (existing) {
    return { chat: await ShowFromUuidService(existing.uuid), created: false };
  }

  let createdUuid: string;
  try {
    createdUuid = await sequelize.transaction(async transaction => {
      const chat = await Chat.create(
        {
          companyId,
          ownerId: userId,
          title: `${me.name} / ${target.name}`,
          directKey
        },
        { transaction }
      );
      await ChatUser.bulkCreate(
        [
          { chatId: chat.id, userId, unreads: 0 },
          { chatId: chat.id, userId: targetId, unreads: 0 }
        ],
        { transaction }
      );
      return chat.uuid;
    });
  } catch (error) {
    if (!(error instanceof UniqueConstraintError)) throw error;
    // Outra requisicao criou a mesma conversa primeiro: reaproveita.
    const winner = await findByKey(companyId, directKey);
    if (!winner) throw error;
    return { chat: await ShowFromUuidService(winner.uuid), created: false };
  }

  return { chat: await ShowFromUuidService(createdUuid), created: true };
};

export default FindOrCreateDirectChatService;
