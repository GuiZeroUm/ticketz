import fs from "fs";
import path from "path";
import mime from "mime-types";
import { Op } from "sequelize";
import Campaign, { TemplateParam } from "../../models/Campaign";
import CampaignOptOut from "../../models/CampaignOptOut";
import CampaignSetting from "../../models/CampaignSetting";
import CampaignShipping from "../../models/CampaignShipping";
import ContactListItem from "../../models/ContactListItem";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import { phoneKey } from "../SgaServices/normalize";
import sentInLast24h from "./sentInLast24h";
import { MetaGraphApiError } from "../MetaWhatsAppServices/MetaGraphApiClient";
import GetMetaPhoneNumberHealthService from "../MetaWhatsAppServices/GetMetaPhoneNumberHealthService";
import SendMetaTemplateMessageService from "../MetaWhatsAppServices/SendMetaTemplateMessageService";
import { uploadMetaMedia } from "../MetaWhatsAppServices/SendMetaMediaMessageService";

// Envio de campanha pela Cloud API oficial. Mesmo desenho de estados da
// cobranca (SgaBillingServices): o estado SENDING e gravado ANTES da chamada de
// rede e uma falha ambigua vira UNCERTAIN, que nunca e reenviada sozinha.
//
//   PREPARING -> SENDING -> SENT -> DELIVERED -> READ
//                      \-> FAILED (a Meta recusou)
//                      \-> UNCERTAIN (rede/timeout: pode ter saido)
//   PREPARING -> SKIPPED (descadastro, numero invalido)

export type OfficialDispatchResult =
  | "SENT"
  | "SKIPPED"
  | "FAILED"
  | "UNCERTAIN"
  | "REQUEUED"
  | "HALTED"
  | "IGNORED";

export interface DispatchDeps {
  // Reagenda este mesmo envio (nao conta como tentativa de reenvio).
  requeue: (delayMs: number) => Promise<void>;
  // Para a campanha inteira e deixa o motivo visivel.
  halt: (reason: string) => Promise<void>;
}

export const TERMINAL_STATUSES = [
  "SENT",
  "DELIVERED",
  "READ",
  "FAILED",
  "UNCERTAIN",
  "SKIPPED"
];

// A Meta conta destinatarios unicos por 24 h; ficar em 90% do teto deixa folga
// para a cobranca automatica, que usa o mesmo numero.
const LIMIT_SAFETY = 0.9;
const DEFAULT_LIMIT = (): number =>
  Number(process.env.CAMPAIGN_OFFICIAL_DEFAULT_DAILY_LIMIT) || 250;
const HEALTH_RETRY_MS = 5 * 60 * 1000;
const CAP_RETRY_MS = 15 * 60 * 1000;
const THROTTLE_RETRY_MS = 2 * 60 * 1000;

// Erros em que a Meta deixa claro que nao entregou e que passam sozinhos.
const RETRY_LATER_CODES = [130429, 131056];
// Erros que indicam problema da conta/template (nao do destinatario): continuar
// so pioraria a qualidade do numero.
const HALT_CODES: Record<number, string> = {
  131048: "SENDER_RESTRICTED",
  131064: "TEMPLATE_CLASSIFICATION_VIOLATION",
  132015: "TEMPLATE_PAUSED",
  132016: "TEMPLATE_DISABLED",
  132001: "TEMPLATE_NOT_APPROVED"
};
const BREAKER_MIN_RESOLVED = 20;
const BREAKER_FAILURE_RATIO = 0.3;

// Chave de comparacao de numero: a Meta pode entregar o remetente sem o nono
// digito dos celulares brasileiros e a lista pode te-lo, entao compara o
// numero BR canonico (DDD + 8 digitos) e, fora disso, so os digitos.
export const optOutKey = (number: unknown): string => {
  const digits = String(number || "").replace(/\D/g, "");
  return phoneKey(digits) || digits;
};

export const isOptedOut = async (
  companyId: number,
  number: unknown
): Promise<boolean> => {
  const key = optOutKey(number);
  if (!key) return false;
  const found = await CampaignOptOut.findOne({
    where: { companyId, number: key },
    attributes: ["id"]
  });
  return !!found;
};

// A Meta recusa parametro vazio, com quebra de linha/tabulacao ou com mais de
// quatro espacos seguidos.
export const sanitizeParam = (value: unknown): string =>
  String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/ {2,}/g, " ")
    .trim();

export const resolveTemplateParams = (
  params: TemplateParam[] | null | undefined,
  contact: { name?: string; number?: string; email?: string },
  expected: number
): string[] | null => {
  const list = params || [];
  if (list.length !== expected) return null;

  const resolved = list.map(param => {
    if (param.source === "name") {
      const name = sanitizeParam(contact.name);
      // Contato sem nome salvo guarda o proprio numero: "Ola, 5568999..." nao.
      return /\p{L}/u.test(name) ? name : "cliente";
    }
    if (param.source === "number") return sanitizeParam(contact.number);
    if (param.source === "email") return sanitizeParam(contact.email);
    return sanitizeParam(param.value);
  });

  return resolved.every(Boolean) ? resolved : null;
};

const operatorLimit = async (companyId: number): Promise<number | null> => {
  const setting = await CampaignSetting.findOne({
    where: { companyId, key: "officialDailyLimit" },
    attributes: ["value"]
  });
  const value = Number(setting?.value);
  return Number.isFinite(value) && value > 0 ? value : null;
};

const mediaIds = new Map<string, string>();

const HEADER_MEDIA_TYPES: Record<string, "image" | "video" | "document"> = {
  IMAGE: "image",
  VIDEO: "video",
  DOCUMENT: "document"
};

// O arquivo sobe uma vez por campanha e o id de midia (valido por semanas na
// Meta) e reaproveitado em todos os envios.
const headerFor = async (
  campaign: Campaign,
  whatsapp: Whatsapp
): Promise<
  | { type: "image" | "video" | "document"; id: string; filename?: string }
  | null
  | "MISSING"
> => {
  const type = HEADER_MEDIA_TYPES[campaign.templateHeaderType || ""];
  if (!type) return null;
  if (!campaign.mediaPath) return "MISSING";

  const key = `${whatsapp.id}:${campaign.id}:${campaign.mediaPath}`;
  let id = mediaIds.get(key);

  if (!id) {
    const file = path.resolve("public", campaign.mediaPath);
    const name = campaign.mediaName || path.basename(file);
    const mimetype = mime.lookup(name) || "application/octet-stream";
    id = await uploadMetaMedia(whatsapp, fs.readFileSync(file), mimetype, name);
    mediaIds.set(key, id);
  }

  return {
    type,
    id,
    filename: type === "document" ? campaign.mediaName : undefined
  };
};

const failureSummary = async (campaignId: number) => {
  const rows = await CampaignShipping.findAll({
    where: { campaignId, status: { [Op.in]: TERMINAL_STATUSES } },
    attributes: ["status"]
  });
  const failed = rows.filter(row => row.status === "FAILED").length;
  return { resolved: rows.length, failed };
};

const markFailed = async (
  shipping: CampaignShipping,
  code: number | null,
  reason: string
) => {
  await shipping.update({
    status: "FAILED",
    failureCode: code,
    failureReason: reason.slice(0, 500)
  });
};

const dispatchOfficialCampaignMessage = async (
  campaign: Campaign,
  shipping: CampaignShipping,
  contact: ContactListItem | null,
  whatsapp: Whatsapp,
  deps: DispatchDeps
): Promise<OfficialDispatchResult> => {
  // So PREPARING (ou registro antigo sem estado) pode sair. Qualquer outro
  // estado, inclusive FAILED e UNCERTAIN, nunca e reenviado automaticamente.
  if (
    shipping.deliveredAt ||
    (shipping.status && shipping.status !== "PREPARING")
  ) {
    return "IGNORED";
  }

  if (!campaign.templateName || !campaign.templateLanguage) {
    await deps.halt("TEMPLATE_NOT_SELECTED");
    return "HALTED";
  }

  const number = String(shipping.number || "").replace(/\D/g, "");

  if (number.length < 10 || number.length > 15) {
    await shipping.update({
      status: "SKIPPED",
      failureReason: "INVALID_NUMBER"
    });
    return "SKIPPED";
  }

  if (await isOptedOut(campaign.companyId, number)) {
    await shipping.update({ status: "SKIPPED", failureReason: "OPTED_OUT" });
    return "SKIPPED";
  }

  // Saude e teto do numero antes de cada envio. Sem leitura da Meta nao se
  // envia as cegas: tenta de novo depois.
  let health;
  try {
    health = await GetMetaPhoneNumberHealthService(whatsapp);
  } catch (error) {
    logger.warn(
      { campaignId: campaign.id, message: (error as Error)?.message },
      "Campaign paused: could not read Meta phone health"
    );
    await deps.requeue(HEALTH_RETRY_MS);
    return "REQUEUED";
  }

  if (health.qualityRating === "RED") {
    await deps.halt("QUALITY_RED");
    return "HALTED";
  }

  const cap = Math.min(
    Math.floor((health.messagingLimit ?? DEFAULT_LIMIT()) * LIMIT_SAFETY),
    (await operatorLimit(campaign.companyId)) ?? Number.MAX_SAFE_INTEGER
  );

  if ((await sentInLast24h(whatsapp.id)) >= cap) {
    await deps.requeue(CAP_RETRY_MS);
    return "REQUEUED";
  }

  const resolved = resolveTemplateParams(
    campaign.templateParams,
    {
      name: contact?.name,
      number: contact?.number ?? shipping.number,
      email: contact?.email
    },
    (campaign.templateParams || []).length
  );

  if (!resolved) {
    await markFailed(shipping, null, "INVALID_TEMPLATE_PARAMS");
    return "FAILED";
  }

  // Marca antes de qualquer I/O: um crash depois daqui deixa SENDING, que a
  // recuperacao trata como UNCERTAIN, nunca como "pode reenviar".
  const [claimed] = await CampaignShipping.update(
    { status: "SENDING" },
    {
      where: {
        id: shipping.id,
        [Op.or]: [{ status: null }, { status: "PREPARING" }]
      }
    }
  );

  if (!claimed) return "IGNORED";

  try {
    const header = await headerFor(campaign, whatsapp);

    if (header === "MISSING") {
      await markFailed(shipping, null, "MISSING_HEADER_MEDIA");
      await deps.halt("MISSING_HEADER_MEDIA");
      return "HALTED";
    }

    const wamid = await SendMetaTemplateMessageService({
      whatsapp,
      to: number,
      name: campaign.templateName,
      language: campaign.templateLanguage,
      parameters: resolved,
      ...(header ? { header } : {})
    });

    const now = new Date();
    await shipping.update({
      status: "SENT",
      messageId: wamid,
      sentAt: now,
      deliveredAt: now
    });
    return "SENT";
  } catch (error) {
    // O cliente da Graph API transforma QUALQUER erro (inclusive timeout sem
    // resposta) em MetaGraphApiError; so um `graphCode` prova que a Meta
    // respondeu e recusou. Sem codigo, o envio e ambiguo (UNCERTAIN).
    if (error instanceof MetaGraphApiError && error.graphCode !== undefined) {
      const code = error.graphCode;

      if (RETRY_LATER_CODES.includes(code)) {
        await shipping.update({ status: "PREPARING" });
        await deps.requeue(THROTTLE_RETRY_MS);
        return "REQUEUED";
      }

      await markFailed(shipping, code, error.message);

      if (HALT_CODES[code]) {
        await deps.halt(HALT_CODES[code]);
        return "HALTED";
      }

      const { resolved: total, failed } = await failureSummary(campaign.id);
      if (
        total >= BREAKER_MIN_RESOLVED &&
        failed / total > BREAKER_FAILURE_RATIO
      ) {
        await deps.halt("HIGH_FAILURE_RATE");
        return "HALTED";
      }

      return "FAILED";
    }

    // Sem resposta da Meta: pode ter saido. Nunca reenviar sozinho.
    logger.error(
      {
        campaignId: campaign.id,
        shippingId: shipping.id,
        message: (error as Error)?.message
      },
      "Official campaign send is uncertain"
    );
    await shipping.update({
      status: "UNCERTAIN",
      failureReason: "NO_RESPONSE_FROM_META"
    });
    return "UNCERTAIN";
  }
};

export default dispatchOfficialCampaignMessage;
