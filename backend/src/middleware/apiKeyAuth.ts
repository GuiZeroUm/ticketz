import { NextFunction, Request, Response } from "express";
import AppError from "../errors/AppError";
import { ApiKeyRole } from "../models/ApiKey";
import { ensureCompanyActive } from "./isAuth";
import { extractBearerApiKey } from "../services/ApiKeyServices/apiKeyCrypto";
import ValidateApiKeyService from "../services/ApiKeyServices/ValidateApiKeyService";
import {
  apiCompanyLimiter,
  apiKeyLimiter,
  FixedWindowRateLimiter
} from "../services/ApiKeyServices/rateLimiter";
import touchLastUsed from "../services/ApiKeyServices/touchLastUsed";
import { roleAtLeast } from "../services/ApiKeyServices/roles";

const COMPANY_HEADERS = ["x-company-id", "x-target-company-id"];

const foreignCompanyIn = (value: unknown, companyId: number): boolean => {
  if (value === undefined || value === null || value === "") return false;
  if (Array.isArray(value)) {
    return value.some(item => foreignCompanyIn(item, companyId));
  }
  return Number(value) !== Number(companyId);
};

// Qualquer companyId diferente da empresa da chave (query, body ou header)
// e rejeitado - nunca ignorado - para que a tentativa fique visivel.
export const rejectForeignCompany = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const companyId = req.apiKey?.companyId ?? req.companyId;
  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? (req.body as Record<string, unknown>)
      : {};
  const candidates: unknown[] = [
    (req.query as Record<string, unknown>)?.companyId,
    body.companyId,
    ...COMPANY_HEADERS.map(header => req.headers[header])
  ];
  if (candidates.some(value => foreignCompanyIn(value, companyId))) {
    throw new AppError("ERR_TARGET_COMPANY_FORBIDDEN", 403);
  }
  next();
};

const applyLimit = (
  res: Response,
  limiter: FixedWindowRateLimiter,
  bucket: string
): void => {
  const result = limiter.hit(bucket);
  if (!result.allowed) {
    res.setHeader(
      "Retry-After",
      String(Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000)))
    );
    throw new AppError("ERR_API_RATE_LIMIT", 429);
  }
};

// Valida o Bearer ewk_..., aplica os limites por chave e por empresa e
// preenche req.user/req.companyId/req.apiKey. Compartilhado entre a API v1 e o
// servidor MCP (/mcp), para que as duas portas apliquem exatamente as mesmas
// regras (revogacao, expiracao, papel relido do banco, rate limit).
export const authenticateApiKeyRequest = async (
  req: Request,
  res: Response
): Promise<void> => {
  const header = req.headers.authorization;
  if (!header) {
    throw new AppError("ERR_API_KEY_MISSING", 401);
  }
  const token = extractBearerApiKey(header);
  if (!token) {
    throw new AppError("ERR_API_KEY_INVALID", 401);
  }

  const { apiKey, user, effectiveRole } = await ValidateApiKeyService(token);

  applyLimit(res, apiKeyLimiter, `key:${apiKey.id}`);
  applyLimit(res, apiCompanyLimiter, `company:${apiKey.companyId}`);

  await ensureCompanyActive(apiKey.companyId);

  req.user = {
    id: String(user.id),
    // Os services existentes decidem por profile: a chave `user` sempre
    // opera como user, mesmo que o dono seja admin.
    profile: effectiveRole === "user" ? "user" : "admin",
    isSuper: effectiveRole === "superadmin",
    companyId: apiKey.companyId
  };
  req.companyId = apiKey.companyId;
  req.apiKey = {
    id: apiKey.id,
    name: apiKey.name,
    role: apiKey.role,
    effectiveRole,
    userId: user.id,
    companyId: apiKey.companyId,
    scopes: Array.isArray(apiKey.scopes) ? apiKey.scopes : null,
    allowedWhatsappIds: Array.isArray(apiKey.allowedWhatsappIds)
      ? apiKey.allowedWhatsappIds.map(Number)
      : null
  };

  touchLastUsed(apiKey.id);
};

const apiKeyAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  await authenticateApiKeyRequest(req, res);
  rejectForeignCompany(req, res, next);
};

export const scopeAllowed = (
  scopes: string[] | null,
  scope?: string
): boolean => {
  if (!scope || !scopes || !scopes.length) return true;
  const [domain] = scope.split(":");
  return (
    scopes.includes("*") ||
    scopes.includes(scope) ||
    scopes.includes(`${domain}:*`)
  );
};

// Exige papel efetivo minimo e, quando a chave tem escopos, o escopo da rota.
export const requireApiRole =
  (minimum: ApiKeyRole, scope?: string) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.apiKey) {
      throw new AppError("ERR_API_KEY_MISSING", 401);
    }
    if (!roleAtLeast(req.apiKey.effectiveRole, minimum)) {
      throw new AppError("ERR_NO_PERMISSION", 403);
    }
    if (!scopeAllowed(req.apiKey.scopes, scope)) {
      throw new AppError("ERR_INSUFFICIENT_SCOPE", 403);
    }
    next();
  };

export default apiKeyAuth;
