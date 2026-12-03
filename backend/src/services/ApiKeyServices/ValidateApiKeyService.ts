import AppError from "../../errors/AppError";
import ApiKey, { ApiKeyRole } from "../../models/ApiKey";
import User from "../../models/User";
import { hashApiKey, safeHashEqual } from "./apiKeyCrypto";
import { currentUserRole, ROLE_RANK } from "./roles";

export interface ApiKeyContext {
  apiKey: ApiKey;
  user: User;
  effectiveRole: ApiKeyRole;
}

// Valida o token e reavalia o papel do dono a cada requisicao (sem cache).
// Papel efetivo = min(apiKey.role, papel real atual do usuario). Se o
// usuario perdeu o nivel exigido pela chave, a chave falha fechada com 403
// ERR_API_KEY_ROLE_REVOKED em vez de degradar silenciosamente.
const ValidateApiKeyService = async (
  token: string,
  now: Date = new Date()
): Promise<ApiKeyContext> => {
  const tokenHash = hashApiKey(token);
  const apiKey = await ApiKey.findOne({ where: { tokenHash } });

  if (!apiKey || !safeHashEqual(apiKey.tokenHash, tokenHash)) {
    throw new AppError("ERR_API_KEY_INVALID", 401);
  }
  if (apiKey.revokedAt) {
    throw new AppError("ERR_API_KEY_REVOKED", 401);
  }
  if (
    apiKey.expiresAt &&
    new Date(apiKey.expiresAt).getTime() <= now.getTime()
  ) {
    throw new AppError("ERR_API_KEY_EXPIRED", 401);
  }

  const user = await User.findByPk(apiKey.userId, {
    attributes: ["id", "name", "email", "profile", "super", "companyId"]
  });
  if (!user || Number(user.companyId) !== Number(apiKey.companyId)) {
    throw new AppError("ERR_API_KEY_INVALID", 401);
  }

  const userRole = currentUserRole(user);
  if (ROLE_RANK[apiKey.role] > ROLE_RANK[userRole]) {
    throw new AppError("ERR_API_KEY_ROLE_REVOKED", 403);
  }

  return { apiKey, user, effectiveRole: apiKey.role };
};

export default ValidateApiKeyService;
