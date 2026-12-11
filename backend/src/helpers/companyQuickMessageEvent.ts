import { emitToCompany } from "./emitToCompany";

/**
 * Mensagens rápidas pertencem a um usuário, mas o evento vai para a sala da
 * empresa. Por isso envia apenas a ação e o id: nenhuma tela do frontend
 * escuta company-X-quickmessage hoje, e quem precisar recarrega pela API, que
 * já filtra por usuário.
 */
export const emitCompanyQuickMessage = (
  companyId: unknown,
  action: "create" | "update" | "delete",
  id: number | string
): boolean =>
  emitToCompany(companyId, cid => `company-${cid}-quickmessage`, {
    action,
    id
  });
