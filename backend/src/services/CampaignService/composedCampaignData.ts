import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";
import Whatsapp from "../../models/Whatsapp";
import composeCampaignTemplate from "./composeCampaignTemplate";

export const MAX_SEND_WINDOW_MINUTES = 12 * 60;

// Estado de aprovacao e gravado so pelo sistema: vindo do navegador, permitiria
// marcar como aprovado o que a Meta nunca viu.
const SYSTEM_FIELDS = [
  "haltReason",
  "approvalStatus",
  "approvalTemplateId",
  "approvalReason",
  "approvalRequestedBy",
  "approvalRequestedAt",
  "approvalResolvedAt"
];

export const stripSystemFields = <T extends object>(data: T): T => {
  SYSTEM_FIELDS.forEach(field => {
    delete (data as Record<string, unknown>)[field];
  });
  return data;
};

export const normalizeSendWindow = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const minutes = Number(value);
  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > MAX_SEND_WINDOW_MINUTES
  ) {
    throw new AppError("ERR_CAMPAIGN_SEND_WINDOW", 400);
  }
  return minutes;
};

interface ComposedInput {
  name: string;
  companyId: number;
  contactListId?: number;
  whatsappId?: number;
  scheduledAt?: Date | string | null;
  message1?: string;
  optOutButton?: boolean;
  sendWindowMinutes?: number | null;
}

const schedule = (data: ComposedInput) => ({
  name: data.name,
  contactListId: data.contactListId ?? null,
  scheduledAt: data.scheduledAt || null,
  sendWindowMinutes: normalizeSendWindow(data.sendWindowMinutes)
});

const content = async (data: ComposedInput) => {
  const connection = await Whatsapp.findOne({
    where: { id: data.whatsappId || 0, companyId: data.companyId }
  });
  if (!connection || connection.apiMode !== "official") {
    throw new AppError("ERR_CAMPAIGN_COMPOSED_OFFICIAL_ONLY", 400);
  }
  // Valida ja ao salvar, para o erro aparecer com o texto ainda na tela.
  composeCampaignTemplate(data.message1);

  return {
    whatsappId: connection.id,
    message1: data.message1,
    optOutButton: data.optOutButton !== false
  };
};

// Rascunho: nunca nasce PROGRAMADA, porque sem a aprovacao da Meta o
// agendador dispararia uma campanha sem template.
export const composedCreateData = async (data: ComposedInput) => ({
  ...schedule(data),
  ...(await content(data)),
  companyId: data.companyId,
  composed: true,
  confirmation: false,
  status: "INATIVA"
});

export const composedUpdateData = async (
  record: Campaign,
  data: ComposedInput,
  now = Date.now()
): Promise<Record<string, unknown>> => {
  if (["EM_ANDAMENTO", "FINALIZADA"].includes(record.status)) {
    throw new AppError("ERR_CAMPAIGN_NOT_EDITABLE", 409);
  }

  const values = schedule(data);
  const at = values.scheduledAt ? new Date(values.scheduledAt).getTime() : 0;

  // Em analise ou aprovada, texto e midia sao os que a Meta viu; so publico,
  // nome e horario ainda mudam.
  if (record.status === "EM_APROVACAO") {
    if (at <= now) throw new AppError("ERR_CAMPAIGN_SCHEDULE_REQUIRED", 400);
    return values;
  }

  if (record.approvalStatus === "APPROVED") {
    if (values.scheduledAt && at <= now) {
      throw new AppError("ERR_CAMPAIGN_SCHEDULE_REQUIRED", 400);
    }
    if (record.status === "CANCELADA") return values;
    return {
      ...values,
      status: values.scheduledAt ? "PROGRAMADA" : "INATIVA"
    };
  }

  return { ...values, ...(await content(data)) };
};

export const assertMediaEditable = (campaign: Campaign): void => {
  if (
    campaign.composed &&
    (campaign.status === "EM_APROVACAO" ||
      campaign.approvalStatus === "APPROVED")
  ) {
    throw new AppError("ERR_CAMPAIGN_CONTENT_LOCKED", 409);
  }
};
