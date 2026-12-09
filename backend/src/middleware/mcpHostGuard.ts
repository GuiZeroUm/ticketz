import { NextFunction, Request, Response } from "express";

// Protecao contra DNS rebinding e chamadas de navegador nao autorizadas no
// /mcp (equivalente ao enableDnsRebindingProtection + allowedHosts do SDK,
// mas comparando so o hostname, sem porta, para funcionar atras do proxy).
//
// - MCP_ALLOWED_HOSTS: hostnames extras separados por virgula ("*" desliga a
//   checagem de Host).
// - MCP_ALLOWED_ORIGINS: origens extras de navegador separadas por virgula.
//   Requisicao sem Origin (Claude Code, Claude Desktop, servidores) passa.

const LOOPBACK = ["localhost", "127.0.0.1", "[::1]"];
const DEFAULT_ORIGINS = [
  "https://claude.ai",
  "https://chatgpt.com",
  "https://chat.openai.com"
];

const splitList = (value?: string): string[] =>
  (value || "")
    .split(",")
    .map(item => item.trim())
    .filter(Boolean);

const hostnameOf = (value?: string): string | null => {
  if (!value) return null;
  try {
    const url = value.includes("://") ? value : `http://${value}`;
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
};

const originOf = (value?: string): string | null => {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};

const configuredUrls = (): string[] =>
  [
    process.env.MCP_BASE_URL,
    process.env.BACKEND_URL,
    process.env.FRONTEND_URL
  ].filter(Boolean) as string[];

export const mcpAllowedHosts = (): string[] | null => {
  const extra = splitList(process.env.MCP_ALLOWED_HOSTS);
  if (extra.includes("*")) return null;
  const hosts = new Set<string>(LOOPBACK);
  configuredUrls().forEach(url => {
    const host = hostnameOf(url);
    if (host) hosts.add(host);
  });
  extra.forEach(item => {
    const host = hostnameOf(item);
    if (host) hosts.add(host);
  });
  return Array.from(hosts);
};

export const mcpAllowedOrigins = (): string[] => {
  const origins = new Set<string>(DEFAULT_ORIGINS);
  [...configuredUrls(), ...splitList(process.env.MCP_ALLOWED_ORIGINS)].forEach(
    url => {
      const origin = originOf(url);
      if (origin) origins.add(origin);
    }
  );
  return Array.from(origins);
};

const reject = (res: Response, message: string): void => {
  res.status(403).json({
    jsonrpc: "2.0",
    error: { code: -32000, message },
    id: null
  });
};

export const mcpHostGuard = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const hosts = mcpAllowedHosts();
  if (hosts) {
    const host = hostnameOf(req.headers.host);
    if (!host || !hosts.includes(host)) {
      reject(res, "Invalid Host header");
      return;
    }
  }
  const origin = req.headers.origin;
  if (origin && !mcpAllowedOrigins().includes(originOf(origin) || "")) {
    reject(res, "Invalid Origin header");
    return;
  }
  next();
};

export default mcpHostGuard;
