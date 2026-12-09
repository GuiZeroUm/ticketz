import crypto from "crypto";
import { compare } from "bcryptjs";
import { Sequelize } from "sequelize";
import User from "../../models/User";
import Company from "../../models/Company";
import Setting from "../../models/Setting";
import AppError from "../../errors/AppError";
import { cacheLayer } from "../../libs/cache";
import { runtimeOwnsCompany } from "../../helpers/tenantRuntime";
import { tenantUrl } from "../PlatformServices/PlatformSerializers";
import {
  createAccessToken,
  createRefreshToken
} from "../../helpers/CreateTokens";
import { SerializeUser } from "../../helpers/SerializeUser";

export const SELECTION_TTL_SECONDS = 120;
const SELECTION_KEY_PREFIX = "login:discover:sel:";
const SELECTION_TOKEN_REGEX = /^[0-9a-f]{64}$/;

// Hash bcrypt (custo 8, igual ao do model User) de um valor aleatorio sem
// conta associada. Usado apenas para equalizar o tempo de resposta quando
// nenhuma conta executou bcrypt.
export const DUMMY_BCRYPT_HASH =
  "$2a$08$V8gMQNiZghv2hCOGWKsWtOiYN3H48XXRc63TBCUvfKRAtmm0DXNta";

const INCLUDE = ["queues", { model: Company, include: [{ model: Setting }] }];

export const isLoginDiscoveryEnabled = (): boolean => {
  const flag = (process.env.LOGIN_DISCOVERY_ENABLED || "").trim().toLowerCase();
  return flag === "true" || flag === "1";
};

export const normalizeDiscoveryEmail = (email: unknown): string =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

export const hashDiscoveryValue = (value: string): string =>
  crypto.createHash("sha256").update(value).digest("hex");

const masterCompanyId = (): number => {
  const configured = Number(process.env.MASTER_COMPANY_ID || 1);
  return Number.isInteger(configured) && configured > 0 ? configured : 1;
};

const frontendBaseUrl = (): string =>
  (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/+$/, "");

// Empresa master (ou sem slug) usa a URL base; as demais usam o subdominio
// derivado de FRONTEND_URL pela mesma regra da API de plataforma.
export const companyAppUrl = (
  company: Pick<Company, "id" | "slug">
): string => {
  if (!company.slug || Number(company.id) === masterCompanyId()) {
    return frontendBaseUrl();
  }
  return tenantUrl(company.slug);
};

export interface DiscoveredCompany {
  id: number;
  name: string;
  slug: string | null;
  appUrl: string;
}

export const describeCompany = (company: Company): DiscoveredCompany => ({
  id: company.id,
  name: company.name,
  slug: company.slug || null,
  appUrl: companyAppUrl(company)
});

// Mesma regra de bloqueio aplicada pelo AuthUserService (empresa suspensa,
// cancelada ou inativa) acrescida do escopo do runtime dedicado.
export const isCompanyLoginAllowed = (company?: Company | null): boolean =>
  !!company &&
  !!company.status &&
  company.platformStatus !== "suspenso" &&
  company.platformStatus !== "cancelado" &&
  runtimeOwnsCompany(company.id);

export interface AuthenticatedResult {
  status: "authenticated";
  token: string;
  refreshToken: string;
  user: Awaited<ReturnType<typeof SerializeUser>>;
  company: DiscoveredCompany;
}

export interface SelectionResult {
  status: "selection_required";
  selectionToken: string;
  expiresIn: number;
  companies: DiscoveredCompany[];
}

interface SelectionPair {
  companyId: number;
  userId: number;
  tokenVersion: number;
}

const issueSession = async (user: User): Promise<AuthenticatedResult> => {
  const token = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  const serialized = await SerializeUser(user);
  return {
    status: "authenticated",
    token,
    refreshToken,
    user: serialized,
    company: describeCompany(user.company)
  };
};

const selectionKey = (token: string): string =>
  `${SELECTION_KEY_PREFIX}${hashDiscoveryValue(token)}`;

const invalidCredentials = () => new AppError("ERR_INVALID_CREDENTIALS", 401);

export const discoverLogin = async (
  rawEmail: unknown,
  password: unknown
): Promise<AuthenticatedResult | SelectionResult> => {
  if (typeof rawEmail !== "string" || typeof password !== "string") {
    throw new AppError("ERR_VALIDATION", 400);
  }
  const email = normalizeDiscoveryEmail(rawEmail);
  if (!email || !password || email.length > 320 || password.length > 1024) {
    throw new AppError("ERR_VALIDATION", 400);
  }

  const users = await User.findAll({
    where: Sequelize.where(
      Sequelize.fn("LOWER", Sequelize.col("User.email")),
      email
    ),
    include: INCLUDE,
    order: [["companyId", "ASC"]]
  });

  // bcrypt em TODAS as contas, sem curto-circuito e antes de qualquer filtro
  // por status da empresa, para nao expor diferenca de tempo.
  const matches: boolean[] = [];
  let bcryptRuns = 0;
  // eslint-disable-next-line no-restricted-syntax
  for (const user of users) {
    let ok = false;
    if (user.passwordHash) {
      bcryptRuns += 1;
      try {
        ok = await user.checkPassword(password);
      } catch {
        ok = false;
      }
    }
    matches.push(ok);
  }
  if (bcryptRuns === 0) {
    await compare(password, DUMMY_BCRYPT_HASH);
  }

  const valid = users.filter(
    (user, index) => matches[index] && isCompanyLoginAllowed(user.company)
  );

  if (valid.length === 0) {
    throw invalidCredentials();
  }

  if (valid.length === 1) {
    return issueSession(valid[0]);
  }

  const selectionToken = crypto.randomBytes(32).toString("hex");
  const pairs: SelectionPair[] = valid.map(user => ({
    companyId: user.companyId,
    userId: user.id,
    tokenVersion: user.tokenVersion || 0
  }));
  await cacheLayer.set(
    selectionKey(selectionToken),
    JSON.stringify(pairs),
    "EX",
    SELECTION_TTL_SECONDS
  );

  return {
    status: "selection_required",
    selectionToken,
    expiresIn: SELECTION_TTL_SECONDS,
    companies: valid.map(user => describeCompany(user.company))
  };
};

export const isValidSelectionToken = (value: unknown): value is string =>
  typeof value === "string" && SELECTION_TOKEN_REGEX.test(value);

const parseCompanyId = (value: unknown): number | null => {
  const parsed =
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  return typeof parsed === "number" &&
    Number.isSafeInteger(parsed) &&
    parsed > 0
    ? parsed
    : null;
};

export const selectLoginCompany = async (
  selectionToken: unknown,
  rawCompanyId: unknown
): Promise<AuthenticatedResult> => {
  const companyId = parseCompanyId(rawCompanyId);
  if (!isValidSelectionToken(selectionToken) || companyId === null) {
    throw new AppError("ERR_VALIDATION", 400);
  }

  // Consumo atomico: o token vale para uma unica tentativa.
  const stored = await cacheLayer.getDel(selectionKey(selectionToken));
  if (!stored) {
    throw new AppError("ERR_INVALID_SELECTION_TOKEN", 401);
  }

  let pairs: SelectionPair[] = [];
  try {
    pairs = JSON.parse(stored);
  } catch {
    pairs = [];
  }
  const pair = Array.isArray(pairs)
    ? pairs.find(item => Number(item?.companyId) === companyId)
    : undefined;
  if (!pair) {
    throw new AppError("ERR_INVALID_SELECTION_TOKEN", 401);
  }

  const user = await User.findByPk(pair.userId, { include: INCLUDE });
  if (
    !user ||
    Number(user.companyId) !== companyId ||
    (user.tokenVersion || 0) !== pair.tokenVersion ||
    !isCompanyLoginAllowed(user.company)
  ) {
    throw invalidCredentials();
  }

  return issueSession(user);
};
