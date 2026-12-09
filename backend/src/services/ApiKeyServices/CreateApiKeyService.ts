import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import ApiKey, { ApiKeyRole } from "../../models/ApiKey";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import { generateApiKeyToken } from "./apiKeyCrypto";
import { currentUserRole, isApiRole, ROLE_RANK } from "./roles";
import serializeApiKey from "./serializeApiKey";

export const SUPERADMIN_KEY_MAX_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_NAME_LENGTH = 80;
const MAX_SCOPES = 100;

export interface CreateApiKeyInput {
  requestUserId: number;
  companyId: number;
  name: unknown;
  role?: unknown;
  expiresAt?: unknown;
  scopes?: unknown;
  allowedWhatsappIds?: unknown;
  now?: Date;
}

const parseScopes = (scopes: unknown): string[] | null => {
  if (scopes === undefined || scopes === null) return null;
  if (
    !Array.isArray(scopes) ||
    scopes.length > MAX_SCOPES ||
    scopes.some(
      scope => typeof scope !== "string" || !scope.trim() || scope.length > 64
    )
  ) {
    throw new AppError("ERR_API_KEY_INVALID_SCOPES", 400);
  }
  return Array.from(new Set(scopes.map(scope => scope.trim())));
};

const parseWhatsappIds = async (
  ids: unknown,
  companyId: number
): Promise<number[] | null> => {
  if (ids === undefined || ids === null) return null;
  if (
    !Array.isArray(ids) ||
    ids.some(id => !Number.isSafeInteger(Number(id)) || Number(id) <= 0)
  ) {
    throw new AppError("ERR_API_KEY_INVALID_WHATSAPP", 400);
  }
  const unique = Array.from(new Set(ids.map(Number)));
  if (!unique.length) return [];
  const owned = await Whatsapp.count({
    where: { id: { [Op.in]: unique }, companyId }
  });
  if (owned !== unique.length) {
    throw new AppError("ERR_API_KEY_INVALID_WHATSAPP", 400);
  }
  return unique;
};

const parseExpiresAt = (
  value: unknown,
  role: ApiKeyRole,
  now: Date
): Date | null => {
  let expiresAt: Date | null = null;
  if (value !== undefined && value !== null && value !== "") {
    expiresAt = new Date(value as string);
    if (Number.isNaN(expiresAt.getTime())) {
      throw new AppError("ERR_API_KEY_INVALID_EXPIRATION", 400);
    }
    if (expiresAt.getTime() <= now.getTime()) {
      throw new AppError("ERR_API_KEY_INVALID_EXPIRATION", 400);
    }
  }
  if (role === "superadmin") {
    const max = new Date(now.getTime() + SUPERADMIN_KEY_MAX_DAYS * DAY_MS);
    if (!expiresAt) return max;
    if (expiresAt.getTime() > max.getTime()) {
      throw new AppError("ERR_API_KEY_EXPIRATION_TOO_LONG", 400);
    }
  }
  return expiresAt;
};

// Cria a chave para o proprio solicitante (sessao JWT do painel). O papel da
// chave nunca pode passar o papel real do solicitante, relido do banco.
const CreateApiKeyService = async ({
  requestUserId,
  companyId,
  name,
  role = "user",
  expiresAt,
  scopes,
  allowedWhatsappIds,
  now = new Date()
}: CreateApiKeyInput) => {
  if (!isApiRole(role)) {
    throw new AppError("ERR_API_KEY_INVALID_ROLE", 400);
  }
  const cleanName = typeof name === "string" ? name.trim() : "";
  if (!cleanName || cleanName.length > MAX_NAME_LENGTH) {
    throw new AppError("ERR_API_KEY_INVALID_NAME", 400);
  }

  const requester = await User.findByPk(requestUserId, {
    attributes: ["id", "profile", "super", "companyId"]
  });
  if (!requester || Number(requester.companyId) !== Number(companyId)) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const requesterRole = currentUserRole(requester);
  if (ROLE_RANK[role] > ROLE_RANK[requesterRole]) {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const parsedExpiresAt = parseExpiresAt(expiresAt, role, now);
  const parsedScopes = parseScopes(scopes);
  const parsedWhatsappIds = await parseWhatsappIds(
    allowedWhatsappIds,
    companyId
  );

  const { token, tokenPrefix, tokenHash } = generateApiKeyToken();

  const apiKey = await ApiKey.create({
    companyId,
    userId: requester.id,
    name: cleanName,
    role,
    tokenPrefix,
    tokenHash,
    scopes: parsedScopes,
    allowedWhatsappIds: parsedWhatsappIds,
    expiresAt: parsedExpiresAt
  } as ApiKey);

  return { apiKey: serializeApiKey(apiKey), token };
};

export default CreateApiKeyService;
