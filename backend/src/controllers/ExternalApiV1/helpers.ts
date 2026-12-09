import { Request, Response } from "express";
import AppError from "../../errors/AppError";
import { ApiActor } from "../../services/ApiKeyServices/ticketAccess";

export const actorOf = (req: Request): ApiActor => {
  if (!req.apiKey) throw new AppError("ERR_API_KEY_MISSING", 401);
  return {
    userId: req.apiKey.userId,
    companyId: req.apiKey.companyId,
    role: req.apiKey.effectiveRole,
    allowedWhatsappIds: req.apiKey.allowedWhatsappIds
  };
};

export const parseId = (value: unknown, notFound: string): number => {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(notFound, 404);
  }
  return id;
};

// Aceita "1,2,3", "[1,2,3]" ou array de query.
export const parseIdList = (value: unknown): number[] => {
  if (value === undefined || value === null || value === "") return [];
  let raw: unknown = value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("[")) {
      try {
        raw = JSON.parse(trimmed);
      } catch {
        throw new AppError("ERR_INVALID_ID_LIST", 400);
      }
    } else {
      raw = trimmed.split(",");
    }
  }
  const list = (Array.isArray(raw) ? raw : [raw]).map(Number);
  if (list.some(id => !Number.isSafeInteger(id) || id <= 0)) {
    throw new AppError("ERR_INVALID_ID_LIST", 400);
  }
  return Array.from(new Set(list));
};

export const pick = <T extends Record<string, unknown>>(
  source: T | undefined,
  keys: readonly string[]
): Partial<T> => {
  const result: Record<string, unknown> = {};
  if (!source || typeof source !== "object") return result as Partial<T>;
  keys.forEach(key => {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      result[key] = source[key];
    }
  });
  return result as Partial<T>;
};

// Rejeita campos fora da lista (incluindo `super`, `tokenVersion`...).
export const assertKnownFields = (
  body: unknown,
  allowed: readonly string[]
): void => {
  if (!body || typeof body !== "object") return;
  const unknown = Object.keys(body as Record<string, unknown>).filter(
    key => !allowed.includes(key)
  );
  if (unknown.length) {
    throw new AppError("ERR_UNKNOWN_FIELD", 400);
  }
};

// Reaproveita um handler de sessao existente trocando os nomes de parametros
// da rota v1 pelos que o handler espera.
export const delegate = (
  handler: (req: Request, res: Response) => Promise<Response | void>,
  req: Request,
  res: Response,
  params: Record<string, string> = {}
): Promise<Response | void> => {
  Object.assign(req.params, params);
  return handler(req, res);
};

export const plain = (value: unknown): Record<string, unknown> => {
  if (value && typeof (value as { toJSON?: unknown }).toJSON === "function") {
    return (value as { toJSON: () => Record<string, unknown> }).toJSON();
  }
  return { ...(value as Record<string, unknown>) };
};
