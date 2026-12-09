import { emitToCompany } from "./emitToCompany";

// Campos lidos pelos listeners de company-X-whatsappSession no frontend
// (useWhatsApps, QrcodeModal e PasskeyModal).
type WhatsappSessionSource = {
  id: number;
  companyId: number;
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

// companyId explicito e usado quando o chamador ja conhece a empresa
// (servicos da Meta recebem companyId validado na requisicao).
export const emitWhatsappSession = (
  whatsapp: WhatsappSessionSource | null | undefined,
  companyId: unknown = whatsapp?.companyId
): boolean => {
  // Sem registro, registro sem id ou companyId que não é inteiro positivo: nada é emitido.
  if (!whatsapp || whatsapp.id === undefined || whatsapp.id === null) {
    return false;
  }

  return emitToCompany(
    companyId,
    id => `company-${id}-whatsappSession`,
    { action: "update", session: serializeWhatsappSession(whatsapp) },
    "admin"
  );
};
