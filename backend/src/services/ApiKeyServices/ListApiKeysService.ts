import { WhereOptions } from "sequelize";
import ApiKey from "../../models/ApiKey";
import User from "../../models/User";
import { currentUserRole } from "./roles";
import serializeApiKey from "./serializeApiKey";

// admin/superadmin veem as chaves da propria empresa; user so as proprias.
const ListApiKeysService = async (requestUserId: number, companyId: number) => {
  const requester = await User.findByPk(requestUserId, {
    attributes: ["id", "profile", "super", "companyId"]
  });
  if (!requester || Number(requester.companyId) !== Number(companyId)) {
    return [];
  }
  const where: WhereOptions = { companyId };
  if (currentUserRole(requester) === "user") {
    Object.assign(where, { userId: requester.id });
  }
  const keys = await ApiKey.findAll({
    where,
    attributes: { exclude: ["tokenHash"] },
    order: [["id", "DESC"]]
  });
  return keys.map(serializeApiKey);
};

export default ListApiKeysService;
