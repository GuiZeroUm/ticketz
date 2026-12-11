import { emitToCompany } from "./emitToCompany";

// Campos lidos pelos listeners de company-X-whatsappSession no frontend
// (useWhatsApps, QrcodeModal e PasskeyModal).
type WhatsappSessionSource = {
  id: number;
  companyId?: number;
  status: string;
  qrcode: string;
  retries: number;
  updatedAt?: Date | string;
};

export const serializeWhatsappSession = (whatsapp: WhatsappSessionSource) => ({
  id: whatsapp.id,
  status: whatsapp.status,
  qrcode: whatsapp.qrcode,
  retries: whatsapp.retries,
  updatedAt: whatsapp.updatedAt
});

/**
 * Notifica os admins da empresa dona da conexão. O companyId explícito é usado
 * quando o chamador já conhece a empresa (serviços da Meta recebem o companyId
 * validado na requisição).
 */
export const emitWhatsappSession = (
  whatsapp: WhatsappSessionSource,
  companyId: unknown = whatsapp?.companyId
): boolean => {
  if (!whatsapp) return false;

  return emitToCompany(
    companyId,
    id => `company-${id}-whatsappSession`,
    { action: "update", session: serializeWhatsappSession(whatsapp) },
    "admin"
  );
};
