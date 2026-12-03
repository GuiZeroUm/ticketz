// Ultima barreira antes de qualquer resposta MCP sair do servidor: remove
// credenciais e segredos em qualquer profundidade, mesmo que um service passe
// a devolver um campo novo. A regra de "o que pode sair" continua nos
// controllers/services; isto so garante que um descuido nao vaze segredo.
const SECRET_KEYS = new Set(
  [
    "session",
    "password",
    "passwordHash",
    "tokenVersion",
    "tokenHash",
    "token",
    "tokenMeta",
    "metaAccessToken",
    "facebookUserToken",
    "facebookPageUserId",
    "accessToken",
    "refreshToken",
    "apiToken",
    "secret",
    "clientSecret",
    "appSecret",
    "webhookSecret",
    "verifyToken",
    "privateKey",
    "socketSessions",
    "dataJson"
  ].map(key => key.toLowerCase())
);

// Chaves que parecem segredo mas sao contrato publico do MCP.
const ALLOWED_KEYS = new Set(["confirmationtoken", "nextcursor"]);

// `apiKey` fica de fora de proposito: get_me devolve a identidade da chave
// (id, nome, papel), nunca o token nem o hash, que ja sao removidos acima.
const SECRET_PATTERN =
  /(secret|password|accesstoken|refreshtoken|usertoken|privatekey)/i;

// Settings sao pares { key, value }: o segredo esta no valor.
const SECRET_SETTING_KEY =
  /(token|secret|password|apikey|api_key|openaikey|asaas)/i;

export const isSecretKey = (key: string): boolean => {
  const lower = key.toLowerCase();
  if (ALLOWED_KEYS.has(lower)) return false;
  return SECRET_KEYS.has(lower) || SECRET_PATTERN.test(key);
};

const toPlain = (value: unknown): unknown => {
  if (
    value &&
    typeof value === "object" &&
    typeof (value as { toJSON?: unknown }).toJSON === "function" &&
    !(value instanceof Date)
  ) {
    return (value as { toJSON: () => unknown }).toJSON();
  }
  return value;
};

export const redactSecrets = (
  input: unknown,
  seen: WeakSet<object> = new WeakSet()
): unknown => {
  const value = toPlain(input);
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return value;
  if (seen.has(value as object)) return undefined;
  seen.add(value as object);

  if (Array.isArray(value)) {
    return value.map(item => redactSecrets(item, seen));
  }

  const source = value as Record<string, unknown>;
  const result: Record<string, unknown> = {};
  Object.keys(source).forEach(key => {
    if (isSecretKey(key)) return;
    result[key] = redactSecrets(source[key], seen);
  });

  if (
    typeof result.key === "string" &&
    Object.prototype.hasOwnProperty.call(result, "value") &&
    (SECRET_SETTING_KEY.test(result.key) || result.key.startsWith("_")) &&
    result.value
  ) {
    result.value = "********";
  }
  return result;
};

export default redactSecrets;
