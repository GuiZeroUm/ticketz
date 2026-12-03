import AppError from "../../errors/AppError";
import ApiKey from "../../models/ApiKey";
import User from "../../models/User";
import { currentUserRole, ROLE_RANK } from "./roles";
import serializeApiKey from "./serializeApiKey";

// Revogacao logica (revokedAt). Sempre filtrada pela empresa do solicitante;
// user so revoga as proprias chaves e ninguem revoga chave de papel acima
// do seu.
const RevokeApiKeyService = async (
  id: number | string,
  requestUserId: number,
  companyId: number,
  now: Date = new Date()
) => {
  const keyId = Number(id);
  if (!Number.isSafeInteger(keyId) || keyId <= 0) {
    throw new AppError("ERR_API_KEY_NOT_FOUND", 404);
  }
  const requester = await User.findByPk(requestUserId, {
    attributes: ["id", "profile", "super", "companyId"]
  });
  if (!requester || Number(requester.companyId) !== Number(companyId)) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const apiKey = await ApiKey.findOne({ where: { id: keyId, companyId } });
  if (!apiKey) {
    throw new AppError("ERR_API_KEY_NOT_FOUND", 404);
  }
  const requesterRole = currentUserRole(requester);
  if (requesterRole === "user" && apiKey.userId !== requester.id) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  if (ROLE_RANK[apiKey.role] > ROLE_RANK[requesterRole]) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  if (!apiKey.revokedAt) {
    await apiKey.update({ revokedAt: now });
  }
  return serializeApiKey(apiKey);
};

export default RevokeApiKeyService;
