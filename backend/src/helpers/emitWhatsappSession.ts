import { getIO } from "../libs/socket";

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
  whatsapp: WhatsappSessionSource,
  companyId: number = whatsapp?.companyId
): void => {
  getIO()
    .to(`company-${companyId}-admin`)
    .emit(`company-${companyId}-whatsappSession`, {
      action: "update",
      session: whatsapp ? serializeWhatsappSession(whatsapp) : undefined
    });
};
