import crypto, { createHmac, randomBytes } from "crypto";

// Formato publico: ewk_<43 caracteres base64url> (32 bytes aleatorios).
export const API_KEY_PREFIX = "ewk_";
const SECRET_BYTES = 32;
const VISIBLE_PREFIX_LENGTH = API_KEY_PREFIX.length + 8;
const TOKEN_PATTERN = /^ewk_[A-Za-z0-9_-]{43}$/;

// O token tem 256 bits de entropia, entao o hash nao precisa ser lento. O
// pepper (quando configurado) impede que um vazamento so do banco permita
// validar tokens offline.
const pepper = (): string =>
  process.env.API_KEY_PEPPER ||
  process.env.ENCRYPTION_KEY ||
  "espaco-whats-api-key-v1";

// Resolvido na chamada (e nao na importacao) para ficar observavel em teste.
const constantTimeEqual = (left: Uint8Array, right: Uint8Array): boolean =>
  (
    crypto.timingSafeEqual as unknown as (
      a: Uint8Array,
      b: Uint8Array
    ) => boolean
  )(left, right);

export const isWellFormedApiKey = (token: unknown): token is string =>
  typeof token === "string" && TOKEN_PATTERN.test(token);

export const hashApiKey = (token: string): string =>
  createHmac("sha256", pepper()).update(token).digest("hex");

export const tokenPrefixOf = (token: string): string =>
  token.slice(0, VISIBLE_PREFIX_LENGTH);

export const generateApiKeyToken = (): {
  token: string;
  tokenPrefix: string;
  tokenHash: string;
} => {
  const token = `${API_KEY_PREFIX}${randomBytes(SECRET_BYTES).toString(
    "base64url"
  )}`;
  return {
    token,
    tokenPrefix: tokenPrefixOf(token),
    tokenHash: hashApiKey(token)
  };
};

// Comparacao em tempo constante entre dois hashes hex. Tamanhos diferentes
// nunca sao iguais (e timingSafeEqual exige o mesmo tamanho).
export const safeHashEqual = (left: string, right: string): boolean => {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const a = Uint8Array.from(Buffer.from(left, "utf8"));
  const b = Uint8Array.from(Buffer.from(right, "utf8"));
  if (a.length !== b.length || a.length === 0) return false;
  return constantTimeEqual(a, b);
};

export const extractBearerApiKey = (
  authorization: string | undefined
): string | null => {
  if (!authorization) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(authorization.trim());
  if (!match) return null;
  return isWellFormedApiKey(match[1]) ? match[1] : null;
};
