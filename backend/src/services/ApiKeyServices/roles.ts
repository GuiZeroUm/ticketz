import { isPlatformSuper } from "../../helpers/platformSuper";
import { ApiKeyRole } from "../../models/ApiKey";

export const API_ROLES: ApiKeyRole[] = ["user", "admin", "superadmin"];

export const ROLE_RANK: Record<ApiKeyRole, number> = {
  user: 0,
  admin: 1,
  superadmin: 2
};

export const isApiRole = (value: unknown): value is ApiKeyRole =>
  typeof value === "string" && API_ROLES.includes(value as ApiKeyRole);

interface RoleCandidate {
  profile?: string | null;
  super?: boolean | null;
  companyId?: number | string | null;
}

// Papel real do usuario hoje, relido do banco. `superadmin` segue a regra da
// plataforma (flag super + empresa master); um super em outra empresa conta
// como admin ou user, conforme o perfil. visibleScreens e ignorado.
export const currentUserRole = (user: RoleCandidate): ApiKeyRole => {
  if (isPlatformSuper(user)) return "superadmin";
  if (user?.profile === "admin" || user?.super === true) return "admin";
  return "user";
};

export const roleAtLeast = (role: ApiKeyRole, minimum: ApiKeyRole): boolean =>
  ROLE_RANK[role] >= ROLE_RANK[minimum];

export const minRole = (a: ApiKeyRole, b: ApiKeyRole): ApiKeyRole =>
  ROLE_RANK[a] <= ROLE_RANK[b] ? a : b;
