import { Op } from "sequelize";
import User from "../../models/User";
import UserSocketSession from "../../models/UserSocketSession";

export interface ChatContact {
  id: number;
  name: string;
  profilePicUrl: string | null;
  online: boolean;
}

// Usuarios internos da empresa disponiveis para conversa 1:1. Retorna apenas
// dados de exibicao (sem e-mail, perfil ou filas).
const ListChatContactsService = async ({
  companyId,
  userId
}: {
  companyId: number;
  userId: number;
}): Promise<ChatContact[]> => {
  const users = await User.findAll({
    where: { companyId, id: { [Op.ne]: userId } },
    attributes: ["id", "name", "profilePicUrl"],
    include: [
      {
        model: UserSocketSession,
        as: "socketSessions",
        attributes: ["id"],
        where: { active: true },
        required: false
      }
    ],
    order: [["name", "ASC"]]
  });

  return users.map(user => ({
    id: user.id,
    name: user.name,
    profilePicUrl: user.profilePicUrl,
    online: Boolean(user.socketSessions?.length)
  }));
};

export default ListChatContactsService;
