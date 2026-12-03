import { Request, Response } from "express";
import AppError from "../../errors/AppError";
import CreateApiKeyService from "../../services/ApiKeyServices/CreateApiKeyService";
import ListApiKeysService from "../../services/ApiKeyServices/ListApiKeysService";
import RevokeApiKeyService from "../../services/ApiKeyServices/RevokeApiKeyService";

// Gestao interna das chaves, so pela sessao JWT do painel. A empresa e o
// dono vem sempre do token de sessao, nunca do corpo.
const assertOwnCompany = (req: Request): void => {
  const bodyCompanyId = req.body?.companyId ?? req.query?.companyId;
  if (
    bodyCompanyId !== undefined &&
    bodyCompanyId !== null &&
    Number(bodyCompanyId) !== Number(req.user.companyId)
  ) {
    throw new AppError("ERR_TARGET_COMPANY_FORBIDDEN", 403);
  }
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  assertOwnCompany(req);
  const keys = await ListApiKeysService(
    Number(req.user.id),
    req.user.companyId
  );
  return res.json({ apiKeys: keys });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  assertOwnCompany(req);
  const { name, role, expiresAt, scopes, allowedWhatsappIds } = req.body || {};
  const result = await CreateApiKeyService({
    requestUserId: Number(req.user.id),
    companyId: req.user.companyId,
    name,
    role,
    expiresAt,
    scopes,
    allowedWhatsappIds
  });
  res.setHeader("Cache-Control", "no-store");
  return res.status(201).json(result);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  assertOwnCompany(req);
  const apiKey = await RevokeApiKeyService(
    req.params.id,
    Number(req.user.id),
    req.user.companyId
  );
  return res.json({ apiKey });
};
