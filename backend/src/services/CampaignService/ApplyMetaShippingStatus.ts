import Campaign from "../../models/Campaign";
import CampaignOptOut from "../../models/CampaignOptOut";
import CampaignShipping from "../../models/CampaignShipping";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";
import { optOutKey } from "./OfficialCampaignDispatch";

export interface MetaStatusEvent {
  id: string;
  status: string;
  recipient_id?: string;
  timestamp?: string;
  errors?: { code?: number; title?: string; message?: string }[];
}

const RANK: Record<string, number> = { SENT: 1, DELIVERED: 2, READ: 3 };
const NEXT: Record<string, string> = {
  sent: "SENT",
  delivered: "DELIVERED",
  read: "READ"
};

// O destinatario escolheu nao receber marketing deste numero pelo proprio
// WhatsApp: nunca mais enviar campanha, sem tentar de novo.
const MARKETING_OPT_OUT_CODE = 131050;

// Recibos do webhook para mensagens de campanha. Escopado pela empresa da
// conexao que recebeu o evento: o wamid sozinho alcancaria outro tenant.
// Devolve true quando o recibo pertence a uma campanha.
const ApplyMetaShippingStatus = async (
  companyId: number,
  event: MetaStatusEvent
): Promise<boolean> => {
  const shipping = await CampaignShipping.findOne({
    where: { messageId: event.id },
    include: [
      {
        model: Campaign,
        as: "campaign",
        required: true,
        where: { companyId }
      }
    ]
  });

  if (!shipping) return false;

  const error = event.errors?.[0];
  const when = event.timestamp
    ? new Date(Number(event.timestamp) * 1000)
    : new Date();

  if (event.status === "failed") {
    await shipping.update({
      status: "FAILED",
      failureCode: error?.code ?? null,
      failureReason: String(error?.title || error?.message || "FAILED").slice(
        0,
        500
      )
    });

    if (error?.code === MARKETING_OPT_OUT_CODE) {
      const key = optOutKey(event.recipient_id || shipping.number);
      if (key) {
        await CampaignOptOut.findOrCreate({
          where: { companyId, number: key },
          defaults: { companyId, number: key, source: "meta-131050" }
        });
      }
    }
  } else {
    const next = NEXT[event.status];
    // So avanca: "delivered" depois de "read" (ordem de chegada nao garantida)
    // ou qualquer recibo sobre um envio ja marcado como falho e ignorado.
    if (
      !next ||
      shipping.status === "FAILED" ||
      (RANK[shipping.status] || 0) >= RANK[next]
    ) {
      return true;
    }

    await shipping.update({
      status: next,
      ...(next === "READ" ? { readAt: when } : {})
    });
  }

  try {
    getIO()
      .to(`company-${companyId}-mainchannel`)
      .emit(`company-${companyId}-campaign`, {
        action: "update",
        record: shipping.campaign
      });
  } catch (err) {
    logger.warn({ err }, "Could not emit campaign shipping update");
  }

  return true;
};

export default ApplyMetaShippingStatus;
