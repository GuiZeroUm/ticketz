import { Request } from "express";
import AppError from "../../errors/AppError";
import { ApiKeyRole } from "../../models/ApiKey";
import { ApiActor } from "../ApiKeyServices/ticketAccess";
import { McpAuthContext } from "./OAuthService";

// Contexto de uma conexao MCP autenticada por chave de API (Bearer ewk_...).
// O papel efetivo ja foi relido do banco nesta mesma requisicao pelo
// ValidateApiKeyService; nada aqui vem de cache nem do cliente.
export type McpApiKeyContext = {
  kind: "api_key";
  apiKeyId: number;
  apiKeyName: string;
  keyRole: ApiKeyRole;
  effectiveRole: ApiKeyRole;
  userId: number;
  companyId: number;
  scopes: string[] | null;
  allowedWhatsappIds: number[] | null;
};

export type McpRequestAuth = McpAuthContext | McpApiKeyContext;

export const isApiKeyAuth = (
  auth: McpRequestAuth | undefined | null
): auth is McpApiKeyContext =>
  !!auth && (auth as McpApiKeyContext).kind === "api_key";

export const apiKeyContextFromRequest = (req: Request): McpApiKeyContext => {
  const key = req.apiKey;
  if (!key) throw new AppError("ERR_API_KEY_MISSING", 401);
  return {
    kind: "api_key",
    apiKeyId: key.id,
    apiKeyName: key.name,
    keyRole: key.role,
    effectiveRole: key.effectiveRole,
    userId: key.userId,
    companyId: key.companyId,
    scopes: key.scopes,
    allowedWhatsappIds: key.allowedWhatsappIds
  };
};

export const actorOfMcp = (auth: McpApiKeyContext): ApiActor => ({
  userId: auth.userId,
  companyId: auth.companyId,
  role: auth.effectiveRole,
  allowedWhatsappIds: auth.allowedWhatsappIds
});

// Escopos OAuth legados que a chave equivalente teria. Permite reaproveitar os
// services das 14 tools originais (que recebem McpAuthContext) sem duplicar a
// regra de negocio. `reports:read` so para admin+, porque as leituras
// agregadas nao aplicam a visibilidade por fila do papel `user`.
export const legacyAuthOf = (auth: McpApiKeyContext): McpAuthContext => {
  const scopes = [
    "conversations:read",
    "quick_messages:read",
    "quick_messages:write",
    "schedules:write"
  ];
  if (auth.effectiveRole !== "user") scopes.push("reports:read");
  return {
    grantId: undefined,
    userId: auth.userId,
    companyId: auth.companyId,
    clientId: `api_key:${auth.apiKeyId}`,
    scopes,
    expiresAt: 0
  };
};
