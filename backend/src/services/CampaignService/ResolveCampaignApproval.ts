import { Op } from "sequelize";
import { runtimeCompanyWhere } from "../../helpers/tenantRuntime";
import Campaign from "../../models/Campaign";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import {
  getMetaGraphApiClient,
  withAuth
} from "../MetaWhatsAppServices/MetaGraphApiClient";
import { clearCampaignTemplatesCache } from "../MetaWhatsAppServices/ListCampaignTemplatesService";
import NotifyCampaignApproval from "./NotifyCampaignApproval";

// Aprovada pouco depois do horario ainda sai; alem disso, disparar sozinho num
// horario que ninguem escolheu seria pior do que pedir uma nova data.
const LATE_TOLERANCE_MS = 60 * 60 * 1000;
const LATE_START_MS = 60 * 1000;
// Submissao que nunca gravou o id do template: o processo caiu no meio.
const INTERRUPTED_MS = 15 * 60 * 1000;
const POLL_INTERVAL_MS = 60 * 1000;

const REFUSED = [
  "REJECTED",
  "DISABLED",
  "DELETED",
  "PENDING_DELETION",
  "LIMIT_EXCEEDED"
];

export interface TemplateDecision {
  status: string;
  reason?: string | null;
}

// Aplica a decisao da Meta uma unica vez. O webhook e a consulta periodica
// podem trazer a mesma decisao ao mesmo tempo; o UPDATE condicional deixa so
// um deles agendar e notificar.
export const applyApprovalDecision = async (
  campaign: Campaign,
  decision: TemplateDecision,
  now = new Date()
): Promise<boolean> => {
  const status = String(decision.status || "").toUpperCase();
  const approved = status === "APPROVED";
  if (!approved && !REFUSED.includes(status)) return false;

  const values: Record<string, unknown> = {
    approvalResolvedAt: now,
    approvalStatus: approved ? "APPROVED" : "REJECTED",
    approvalReason: null
  };

  if (approved) {
    const scheduled = campaign.scheduledAt
      ? new Date(campaign.scheduledAt).getTime()
      : 0;
    const late = now.getTime() - scheduled;

    if (late < 0) {
      values.status = "PROGRAMADA";
    } else if (late <= LATE_TOLERANCE_MS) {
      values.status = "PROGRAMADA";
      values.scheduledAt = new Date(now.getTime() + LATE_START_MS);
    } else {
      values.status = "INATIVA";
    }
  } else {
    const reason = String(decision.reason || "").trim();
    values.status = "REPROVADA";
    values.approvalReason = reason && reason !== "NONE" ? reason : status;
  }

  const [changed] = await Campaign.update(values, {
    where: {
      id: campaign.id,
      status: "EM_APROVACAO",
      approvalTemplateId: campaign.approvalTemplateId ?? null,
      // Se o horario mudou enquanto decidiamos, a proxima consulta refaz a
      // conta com o horario novo em vez de sobrescreve-lo.
      ...(approved ? { scheduledAt: campaign.scheduledAt ?? null } : {})
    }
  });

  if (!changed) return false;

  if (approved) clearCampaignTemplatesCache(campaign.whatsappId);

  await campaign.reload();
  logger.info(
    { campaignId: campaign.id, status: campaign.status },
    "Campaign template approval resolved"
  );
  await NotifyCampaignApproval(campaign);
  return true;
};

// A Meta e a fonte da verdade: o webhook so antecipa esta mesma leitura.
export const refreshCampaignApproval = async (
  campaign: Campaign
): Promise<boolean> => {
  if (!campaign.approvalTemplateId) {
    const requestedAt = new Date(campaign.approvalRequestedAt || 0).getTime();
    if (Date.now() - requestedAt < INTERRUPTED_MS) return false;
    return applyApprovalDecision(campaign, {
      status: "REJECTED",
      reason: "SUBMISSION_INTERRUPTED"
    });
  }

  const whatsapp = await Whatsapp.findOne({
    where: { id: campaign.whatsappId, companyId: campaign.companyId }
  });
  if (!whatsapp?.metaAccessToken) return false;

  const { data } = await getMetaGraphApiClient().get(
    `/${campaign.approvalTemplateId}`,
    {
      ...withAuth(whatsapp.metaAccessToken),
      params: { fields: "id,name,status,rejected_reason" }
    }
  );

  return applyApprovalDecision(campaign, {
    status: data?.status,
    reason: data?.rejected_reason
  });
};

let lastPoll = 0;

export const pollCampaignApprovals = async (
  now = Date.now()
): Promise<void> => {
  if (now - lastPoll < POLL_INTERVAL_MS) return;
  lastPoll = now;

  const pending = await Campaign.findAll({
    where: { status: "EM_APROVACAO", ...runtimeCompanyWhere() }
  });

  for (const campaign of pending) {
    try {
      await refreshCampaignApproval(campaign);
    } catch (error) {
      // Falha de rede nao decide nada: a proxima rodada consulta de novo.
      logger.warn(
        { campaignId: campaign.id, message: (error as Error)?.message },
        "Could not read campaign template status"
      );
    }
  }
};

// Webhook message_template_status_update: vem pela WABA, sem phone_number_id.
export const handleTemplateStatusWebhook = async (
  templateId: unknown
): Promise<void> => {
  const id = String(templateId || "");
  if (!id) return;

  const campaigns = await Campaign.findAll({
    where: {
      status: "EM_APROVACAO",
      approvalTemplateId: { [Op.eq]: id },
      ...runtimeCompanyWhere()
    }
  });

  for (const campaign of campaigns) {
    await refreshCampaignApproval(campaign);
  }
};
