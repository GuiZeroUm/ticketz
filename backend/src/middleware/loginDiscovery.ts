import { NextFunction, Request, RequestHandler, Response } from "express";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import {
  hashDiscoveryValue,
  isLoginDiscoveryEnabled,
  isValidSelectionToken,
  normalizeDiscoveryEmail
} from "../services/UserServices/LoginDiscoveryService";

// Avaliada a cada requisicao: com a flag desligada as rotas nao existem.
export const requireLoginDiscovery = (
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isLoginDiscoveryEnabled()) {
    res.status(404).json({ error: "ERR_NOT_FOUND" });
    return;
  }
  next();
};

const envInt = (name: string, fallback: number): number => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};

const windowMs = () => envInt("LOGIN_DISCOVERY_RATE_WINDOW_MS", 15 * 60 * 1000);

const limiter = (
  prefix: string,
  limit: number,
  keyGenerator: (req: Request) => string | null
): RequestHandler =>
  rateLimit({
    windowMs: windowMs(),
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "ERR_TOO_MANY_REQUESTS" },
    skip: req => keyGenerator(req) === null,
    keyGenerator: req => `${prefix}:${keyGenerator(req)}`
  });

const clientIp = (req: Request): string => ipKeyGenerator(req.ip || "");

// Limitadores sao criados por fabrica para que os limites venham do ambiente
// (LOGIN_DISCOVERY_*_LIMIT) e possam ser isolados em testes.
export const createLoginDiscoveryLimiters = (): {
  discover: RequestHandler[];
  select: RequestHandler[];
} => ({
  discover: [
    limiter("discover-ip", envInt("LOGIN_DISCOVERY_IP_LIMIT", 20), clientIp),
    limiter(
      "discover-email",
      envInt("LOGIN_DISCOVERY_EMAIL_LIMIT", 10),
      req => {
        const email = normalizeDiscoveryEmail(req.body?.email);
        return email ? hashDiscoveryValue(email) : null;
      }
    )
  ],
  select: [
    limiter("select-ip", envInt("LOGIN_DISCOVERY_SELECT_LIMIT", 20), clientIp),
    limiter(
      "select-token",
      envInt("LOGIN_DISCOVERY_SELECT_TOKEN_LIMIT", 5),
      req =>
        isValidSelectionToken(req.body?.selectionToken)
          ? hashDiscoveryValue(req.body.selectionToken)
          : null
    )
  ]
});
