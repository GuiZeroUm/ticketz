// Campos de conexao que nunca podem sair do backend: credenciais do Baileys
// (session), QR de pareamento fora do fluxo de conexao e segredos Meta.
export const WHATSAPP_SECRET_FIELDS = [
  "session",
  "metaAccessToken",
  "facebookUserToken",
  "facebookPageUserId",
  "tokenMeta"
] as const;

type Serializable = { toJSON?: () => unknown } | Record<string, unknown>;

export const sanitizeWhatsapp = (
  whatsapp: Serializable | null | undefined,
  { keepQrcode = true }: { keepQrcode?: boolean } = {}
): Record<string, unknown> | null => {
  if (!whatsapp) return null;
  const plain = (
    typeof (whatsapp as { toJSON?: () => unknown }).toJSON === "function"
      ? (whatsapp as { toJSON: () => unknown }).toJSON()
      : { ...(whatsapp as Record<string, unknown>) }
  ) as Record<string, unknown>;
  WHATSAPP_SECRET_FIELDS.forEach(field => {
    delete plain[field];
  });
  if (!keepQrcode) delete plain.qrcode;
  return plain;
};

export default sanitizeWhatsapp;
