import NodeCache from "node-cache";
import Whatsapp from "../../models/Whatsapp";
import AppError from "../../errors/AppError";
import { logger } from "../../utils/logger";
import { getMetaGraphApiClient, withAuth } from "./MetaGraphApiClient";

export interface MetaPhoneHealth {
  qualityRating: "GREEN" | "YELLOW" | "RED" | "UNKNOWN";
  status: string | null;
  // Destinatarios unicos por 24h fora da janela de atendimento; null quando a
  // Meta nao devolve o campo (nao inventar um teto).
  messagingLimit: number | null;
  messagingLimitTier: string | null;
}

// "TIER_250", "TIER_2K", "TIER_10K", "TIER_100K", "TIER_UNLIMITED".
export const parseMessagingLimit = (tier: unknown): number | null => {
  const match = /^TIER_(\d+)(K)?$/.exec(String(tier || ""));
  if (!match) return null;
  return Number(match[1]) * (match[2] ? 1000 : 1);
};

const normalizeRating = (value: unknown): MetaPhoneHealth["qualityRating"] => {
  const rating = String(value || "").toUpperCase();
  return rating === "GREEN" || rating === "YELLOW" || rating === "RED"
    ? rating
    : "UNKNOWN";
};

// Leitura frequente (modal da campanha e cada ciclo do despacho): sem cache a
// WABA ia ao limite de taxa da Graph API por causa de uma tela aberta.
const cache = new NodeCache({ stdTTL: 60, useClones: false });

export const clearMetaPhoneHealthCache = (whatsappId?: number): void => {
  if (whatsappId === undefined) cache.flushAll();
  else cache.del(String(whatsappId));
};

// Sinal que protege o numero: a mesma linha oficial carrega a cobranca
// automatica, entao qualidade RED ou teto estourado precisa parar a campanha
// antes de a Meta restringir o numero.
const GetMetaPhoneNumberHealthService = async (
  whatsapp: Whatsapp
): Promise<MetaPhoneHealth> => {
  if (!whatsapp.metaPhoneNumberId || !whatsapp.metaAccessToken) {
    throw new AppError("ERR_META_CONNECTION_NOT_CONFIGURED");
  }

  const cached = cache.get<MetaPhoneHealth>(String(whatsapp.id));
  if (cached) return cached;

  const client = getMetaGraphApiClient();
  const auth = withAuth(whatsapp.metaAccessToken);

  const { data } = await client.get(`/${whatsapp.metaPhoneNumberId}`, {
    ...auth,
    params: { fields: "quality_rating,status" }
  });

  // Campo separado: se a Meta renomear/negar este, a qualidade continua valendo.
  let tier: string | null = null;
  try {
    const { data: limit } = await client.get(`/${whatsapp.metaPhoneNumberId}`, {
      ...auth,
      params: { fields: "whatsapp_business_manager_messaging_limit" }
    });
    tier = limit?.whatsapp_business_manager_messaging_limit
      ? String(limit.whatsapp_business_manager_messaging_limit)
      : null;
  } catch (error) {
    logger.warn(
      { whatsappId: whatsapp.id, message: (error as Error)?.message },
      "Could not read the Meta messaging limit"
    );
  }

  const health: MetaPhoneHealth = {
    qualityRating: normalizeRating(data?.quality_rating),
    status: data?.status ? String(data.status) : null,
    messagingLimit: parseMessagingLimit(tier),
    messagingLimitTier: tier
  };

  cache.set(String(whatsapp.id), health);
  return health;
};

export default GetMetaPhoneNumberHealthService;
