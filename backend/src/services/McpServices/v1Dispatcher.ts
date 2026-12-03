import { NextFunction, Request, RequestHandler, Response } from "express";
import AppError from "../../errors/AppError";
import { McpApiKeyContext } from "./McpAuth";

// Executa um handler da API externa v1 dentro do processo, sem HTTP. As tools
// MCP autenticadas por chave reaproveitam assim exatamente os mesmos
// controllers (e, por tras deles, os mesmos services) da rota REST: isolamento
// por empresa, ticketAccess, modo oficial/nao oficial, sanitizacao e travas
// anti-ban ficam num lugar so.

type V1Handler = (req: Request, res: Response) => Promise<unknown> | unknown;

export interface V1Call {
  params?: Record<string, string>;
  query?: Record<string, unknown>;
  body?: unknown;
  // Middlewares da rota v1 a reproduzir antes do handler (ex.: isCompliant).
  middlewares?: RequestHandler[];
}

export interface V1Result {
  status: number;
  body: unknown;
}

class CapturedResponse {
  statusCode = 200;

  body: unknown = undefined;

  finished = false;

  headers: Record<string, string> = {};

  locals: Record<string, unknown> = {};

  get headersSent(): boolean {
    return this.finished;
  }

  status(code: number): this {
    this.statusCode = code;
    return this;
  }

  sendStatus(code: number): this {
    this.statusCode = code;
    this.finished = true;
    return this;
  }

  json(payload: unknown): this {
    this.body = payload;
    this.finished = true;
    return this;
  }

  send(payload?: unknown): this {
    if (payload !== undefined) this.body = payload;
    this.finished = true;
    return this;
  }

  end(): this {
    this.finished = true;
    return this;
  }

  setHeader(name: string, value: unknown): this {
    this.headers[name.toLowerCase()] = String(value);
    return this;
  }

  set(name: string, value: unknown): this {
    return this.setHeader(name, value);
  }

  header(name: string, value: unknown): this {
    return this.setHeader(name, value);
  }

  getHeader(name: string): string | undefined {
    return this.headers[name.toLowerCase()];
  }
}

const buildRequest = (auth: McpApiKeyContext, call: V1Call): Request => {
  const headers: Record<string, string> = {};
  const req = {
    method: "POST",
    url: "/mcp",
    params: { ...(call.params || {}) },
    query: { ...(call.query || {}) },
    body: call.body ?? {},
    headers,
    files: undefined,
    file: undefined,
    get: (name: string) => headers[name.toLowerCase()],
    header: (name: string) => headers[name.toLowerCase()],
    user: {
      id: String(auth.userId),
      profile: auth.effectiveRole === "user" ? "user" : "admin",
      isSuper: auth.effectiveRole === "superadmin",
      companyId: auth.companyId
    },
    companyId: auth.companyId,
    apiKey: {
      id: auth.apiKeyId,
      name: auth.apiKeyName,
      role: auth.keyRole,
      effectiveRole: auth.effectiveRole,
      userId: auth.userId,
      companyId: auth.companyId,
      scopes: auth.scopes,
      allowedWhatsappIds: auth.allowedWhatsappIds
    }
  };
  return req as unknown as Request;
};

const runMiddleware = (
  middleware: RequestHandler,
  req: Request,
  res: Response
): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    const next: NextFunction = (error?: unknown) => {
      if (error) reject(error);
      else resolve();
    };
    try {
      const result = middleware(req, res, next) as unknown;
      if (result && typeof (result as Promise<unknown>).then === "function") {
        (result as Promise<unknown>).catch(reject);
      }
    } catch (error) {
      reject(error);
    }
  });

const errorCodeOf = (body: unknown, status: number): string => {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    if (typeof record.error === "string") return record.error;
    if (typeof record.message === "string") return record.message;
  }
  return status === 404 ? "ERR_NOT_FOUND" : "ERR_REQUEST_FAILED";
};

export const callV1 = async (
  auth: McpApiKeyContext,
  handler: V1Handler,
  call: V1Call = {}
): Promise<V1Result> => {
  const req = buildRequest(auth, call);
  const captured = new CapturedResponse();
  const res = captured as unknown as Response;

  // eslint-disable-next-line no-restricted-syntax
  for (const middleware of call.middlewares || []) {
    await runMiddleware(middleware, req, res);
    if (captured.finished) break;
  }
  if (!captured.finished) await handler(req, res);

  // Handlers de sessao reaproveitados respondem erro com status em vez de
  // lancar: normaliza para o mesmo contrato de erro das tools.
  if (captured.statusCode >= 400) {
    throw new AppError(
      errorCodeOf(captured.body, captured.statusCode),
      captured.statusCode
    );
  }
  return { status: captured.statusCode, body: captured.body };
};

export default callV1;
