import { i18n } from "../../translate/i18n";

export const MESSAGE_LIMIT = 1024;
// Fora do horario/publico, o que a Meta ja viu nao muda mais.
export const isContentLocked = campaign =>
  Boolean(campaign?.composed) &&
  (campaign.status === "EM_APROVACAO" ||
    campaign.approvalStatus === "APPROVED");

export const isCampaignEditable = (campaign, now = Date.now()) => {
  if (["INATIVA", "EM_APROVACAO", "REPROVADA"].includes(campaign.status))
    return true;
  if (campaign.status === "CANCELADA")
    return Boolean(campaign.composed) && campaign.approvalStatus !== "APPROVED";
  return (
    campaign.status === "PROGRAMADA" &&
    new Date(campaign.scheduledAt).getTime() > now + 3600000
  );
};

// O motivo pode ser um codigo da Meta (traduzido aqui) ou o texto que ela
// escreveu para o usuario, exibido como veio.
export const approvalReasonText = reason => {
  if (!reason) return "";
  const key = `campaigns.approval.reasons.${reason}`;
  return /^[A-Z_]+$/.test(reason) && i18n.exists(key) ? i18n.t(key) : reason;
};

// Erros que dao para mostrar antes de salvar, com o texto ainda na tela.
export const composedError = (values, now = Date.now()) => {
  if (!String(values.message1 || "").trim())
    return "ERR_CAMPAIGN_MESSAGE_REQUIRED";
  if (!values.contactListId) return "ERR_CAMPAIGN_CONTACT_LIST_REQUIRED";
  const at = values.scheduledAt ? new Date(values.scheduledAt).getTime() : 0;
  if (!at || at <= now) return "ERR_CAMPAIGN_SCHEDULE_REQUIRED";
  return null;
};
