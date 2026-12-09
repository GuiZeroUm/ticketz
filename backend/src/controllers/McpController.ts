import { NextFunction, Request, Response } from "express";
import mcpConfig from "../config/mcp";
import AppError from "../errors/AppError";
import {
  authenticateApiKeyRequest,
  rejectForeignCompany
} from "../middleware/apiKeyAuth";
import { API_KEY_PREFIX } from "../services/ApiKeyServices/apiKeyCrypto";
import { validateAccessToken } from "../services/McpServices/OAuthService";
import {
  McpApiKeyContext,
  apiKeyContextFromRequest
} from "../services/McpServices/McpAuth";
import {
  API_KEY_TOOLS,
  hasForeignCompanyArgument,
  toolDenialFor
} from "../services/McpServices/toolRegistry";
import {
  TOOL_SCOPES,
  auditDeniedCall,
  handleMcpRequest,
  permissionDeniedResult
} from "../services/McpServices/McpServerService";

type JsonRpcMessage = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: { name?: unknown; arguments?: unknown };
};

const messagesOf = (body: unknown): JsonRpcMessage[] => {
  if (Array.isArray(body)) return body as JsonRpcMessage[];
  if (body && typeof body === "object") return [body as JsonRpcMessage];
  return [];
};

type Denial = {
  message: JsonRpcMessage;
  tool: string;
  code: string;
  status: number;
};

// Checagem previa das chamadas de tool feitas por chave de API: papel efetivo,
// escopos e empresa explicita. A tool recusada nunca chega ao handler; o
// servidor MCP ainda revalida tudo antes de executar (defesa em profundidade).
const findDenial = (auth: McpApiKeyContext, body: unknown): Denial | null => {
  // eslint-disable-next-line no-restricted-syntax
  for (const message of messagesOf(body)) {
    if (message?.method === "tools/call") {
      const tool = String(message.params?.name ?? "");
      const definition = API_KEY_TOOLS[tool];
      if (hasForeignCompanyArgument(definition, message.params?.arguments)) {
        return {
          message,
          tool,
          code: "ERR_TARGET_COMPANY_FORBIDDEN",
          status: 403
        };
      }
      const denial = definition ? toolDenialFor(auth, definition) : null;
      if (denial) return { message, tool, ...denial };
    }
  }
  return null;
};

const apiKeyFailure = (res: Response, error: unknown): void => {
  const status = error instanceof AppError ? error.statusCode : 500;
  const code =
    error instanceof AppError ? error.message : "ERR_INTERNAL_SERVER_ERROR";
  // Sem resource_metadata: a chave invalida nao deve disparar a descoberta
  // OAuth no cliente, so avisar que o token foi recusado.
  if (status === 401) {
    res.setHeader("WWW-Authenticate", 'Bearer error="invalid_token"');
  }
  res.status(status).json({ error: code });
};

const authenticateApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await authenticateApiKeyRequest(req, res);
    rejectForeignCompany(req, res, () => undefined);
  } catch (error) {
    apiKeyFailure(res, error);
    return;
  }

  const auth = apiKeyContextFromRequest(req);
  const denial = findDenial(auth, req.body);
  if (denial) {
    await auditDeniedCall(
      auth,
      denial.tool,
      denial.message.params?.arguments,
      denial.code
    ).catch(() => undefined);
    if (Array.isArray(req.body)) {
      res.status(denial.status).json({
        jsonrpc: "2.0",
        error: { code: -32003, message: denial.code },
        id: null
      });
      return;
    }
    res.status(200).json({
      jsonrpc: "2.0",
      id: denial.message.id ?? null,
      result: permissionDeniedResult(denial.code, denial.status)
    });
    return;
  }
  next();
};

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const challenge = `Bearer resource_metadata="${mcpConfig.protectedResourceMetadata}"`;
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    res.setHeader("WWW-Authenticate", challenge);
    res.status(401).json({ error: "unauthorized" });
    return;
  }

  // Chave de API (Claude Code, Claude Desktop e outros clientes MCP).
  if (authorization.slice(7).trim().startsWith(API_KEY_PREFIX)) {
    await authenticateApiKey(req, res, next);
    return;
  }

  // OAuth 2.1 (ChatGPT/Claude.ai): fluxo original, inalterado.
  try {
    req.mcpAuth = await validateAccessToken(authorization.slice(7));
    const tool = req.body?.params?.name;
    // Mesmo mapa que o registro das ferramentas usa, para o middleware nunca
    // liberar uma chamada que o handler recusaria (ou vice-versa).
    const requiredScope =
      typeof tool === "string" ? TOOL_SCOPES[tool] : undefined;
    if (requiredScope && !req.mcpAuth.scopes.includes(requiredScope)) {
      res.setHeader(
        "WWW-Authenticate",
        `${challenge}, error="insufficient_scope", scope="${requiredScope}"`
      );
      res.status(403).json({ error: "insufficient_scope" });
      return;
    }
    next();
  } catch {
    res.setHeader("WWW-Authenticate", `${challenge}, error="invalid_token"`);
    res.status(401).json({ error: "invalid_token" });
  }
};

export const post = async (req: Request, res: Response): Promise<void> => {
  const auth =
    req.mcpAuth ?? (req.apiKey ? apiKeyContextFromRequest(req) : null);
  if (!auth) throw new AppError("unauthorized", 401);
  try {
    await handleMcpRequest(req, res, auth);
  } catch (error) {
    if (!res.headersSent) {
      const status = error instanceof AppError ? error.statusCode : 500;
      res.status(status).json({
        jsonrpc: "2.0",
        error: {
          code: status === 500 ? -32603 : -32602,
          message: status === 500 ? "Internal server error" : error.message
        },
        id: null
      });
    }
  }
};

// Servidor stateless (sem sessao nem stream SSE de servidor): GET e DELETE
// respondem 405, como a spec Streamable HTTP preve. Clientes como o Claude
// Code tratam o 405 como "sem stream de notificacoes" e seguem so com POST.
export const methodNotAllowed = (_req: Request, res: Response): void => {
  res.setHeader("Allow", "POST");
  res.status(405).json({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed." },
    id: null
  });
};
