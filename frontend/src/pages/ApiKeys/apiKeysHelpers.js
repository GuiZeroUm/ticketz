export const API_KEY_ROLES = ["user", "admin", "superadmin"];

export const DOCS_API_URL = "/api";
export const DOCS_MCP_URL = "/documentacao#servidor-mcp";

// A tela fica com quem administra a empresa. O backend repete a checagem.
export const canManageApiKeys = user =>
  user?.profile === "admin" || user?.super === true;

// "superadmin" só aparece para quem é super. O backend recusa de qualquer forma
// quando o criador não é superadministrador da plataforma.
export const availableRoles = user =>
  user?.super === true ? API_KEY_ROLES : API_KEY_ROLES.slice(0, 2);

export const normalizeApiKeys = data => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.apiKeys)) return data.apiKeys;
  if (Array.isArray(data?.records)) return data.records;
  return [];
};

export const apiKeyStatus = (apiKey, now = Date.now()) => {
  if (apiKey?.revokedAt || apiKey?.status === "revoked") return "revoked";
  if (apiKey?.expiresAt && new Date(apiKey.expiresAt).getTime() <= now)
    return "expired";
  return "active";
};

export const maskedPrefix = apiKey => {
  const prefix = apiKey?.prefix || apiKey?.tokenPrefix || "";
  if (!prefix) return "ewk_…";
  return `${prefix.startsWith("ewk_") ? prefix : `ewk_${prefix}`}…`;
};

// Converte a data do campo (AAAA-MM-DD) para o fim do dia local, em ISO.
export const expiresAtPayload = value => {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  return new Date(year, month - 1, day, 23, 59, 59).toISOString();
};

export const buildCreatePayload = ({ name, role, expiresAt }) => {
  const payload = { name: name.trim(), role };
  const expires = expiresAtPayload(expiresAt);
  if (expires) payload.expiresAt = expires;
  return payload;
};
