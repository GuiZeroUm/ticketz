import { getIO } from "../libs/socket";

export type CompanyRoom = "mainchannel" | "admin";

// Aceita apenas inteiro positivo (ou texto só com dígitos, como chega de
// parâmetros de rota). Qualquer outro valor devolve null.
export const normalizeCompanyId = (companyId: unknown): number | null => {
  const value =
    typeof companyId === "string" && /^\d+$/.test(companyId)
      ? Number(companyId)
      : companyId;

  return typeof value === "number" && Number.isInteger(value) && value > 0
    ? value
    : null;
};

export const companyRoom = (
  companyId: number,
  room: CompanyRoom = "mainchannel"
): string => `company-${companyId}-${room}`;

/**
 * Envia o evento somente para a sala da empresa. Sem companyId válido nada é
 * emitido: `io.to()` com sala vazia ou indefinida alcançaria todos os sockets.
 * O nome do evento é montado a partir do id normalizado.
 */
export const emitToCompany = (
  companyId: unknown,
  event: (id: number) => string,
  payload: unknown,
  room: CompanyRoom = "mainchannel"
): boolean => {
  const id = normalizeCompanyId(companyId);
  if (id === null) return false;

  getIO().to(companyRoom(id, room)).emit(event(id), payload);
  return true;
};
