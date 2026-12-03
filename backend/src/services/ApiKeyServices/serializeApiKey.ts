import ApiKey from "../../models/ApiKey";

// Nunca devolve tokenHash nem o token em texto puro.
export const serializeApiKey = (apiKey: ApiKey) => ({
  id: apiKey.id,
  name: apiKey.name,
  role: apiKey.role,
  tokenPrefix: apiKey.tokenPrefix,
  companyId: apiKey.companyId,
  userId: apiKey.userId,
  scopes: apiKey.scopes ?? null,
  allowedWhatsappIds: apiKey.allowedWhatsappIds ?? null,
  expiresAt: apiKey.expiresAt ?? null,
  revokedAt: apiKey.revokedAt ?? null,
  lastUsedAt: apiKey.lastUsedAt ?? null,
  createdAt: apiKey.createdAt,
  updatedAt: apiKey.updatedAt
});

export default serializeApiKey;
