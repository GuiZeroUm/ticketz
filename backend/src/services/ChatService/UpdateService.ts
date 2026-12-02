import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import User from "../../models/User";

interface ChatData {
  id: number;
  title?: string;
  users?: { id: number }[];
}

export default async function UpdateService(data: ChatData) {
  const { users } = data;
  const record = await Chat.findByPk(data.id, {
    include: [{ model: ChatUser, as: "users" }]
  });
  const { ownerId } = record;

  await record.update({ title: data.title });

  // Conversas 1:1 tem membros fixos (directKey); so o titulo pode mudar.
  if (Array.isArray(users) && !record.directKey) {
    // Preserva as participacoes existentes (e seus contadores de nao lidas);
    // remove apenas quem saiu e cria quem entrou. O dono sempre permanece.
    const desired = new Set([ownerId, ...users.map(user => +user.id)]);
    const current = new Set(record.users.map(member => member.userId));
    const removed = [...current].filter(userId => !desired.has(userId));
    const added = [...desired].filter(userId => !current.has(userId));
    if (removed.length) {
      await ChatUser.destroy({
        where: { chatId: record.id, userId: removed }
      });
    }
    if (added.length) {
      await ChatUser.bulkCreate(
        added.map(userId => ({ chatId: record.id, userId, unreads: 0 }))
      );
    }
  }

  await record.reload({
    include: [
      {
        model: ChatUser,
        as: "users",
        include: [
          {
            model: User,
            as: "user",
            attributes: ["id", "name", "profilePicUrl"]
          }
        ]
      },
      { model: User, as: "owner", attributes: ["id", "name", "profilePicUrl"] }
    ]
  });

  return record;
}
