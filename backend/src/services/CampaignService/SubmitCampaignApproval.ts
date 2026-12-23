import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import {
  getMetaGraphApiClient,
  MetaGraphApiError,
  withAuth
} from "../MetaWhatsAppServices/MetaGraphApiClient";
import { TEMPLATE_LANGUAGE } from "../MetaWhatsAppServices/MetaTemplateFormat";
import UploadMetaTemplateSampleService from "../MetaWhatsAppServices/UploadMetaTemplateSampleService";
import composeCampaignTemplate, {
  OPT_OUT_BUTTON_TEXT
} from "./composeCampaignTemplate";
import prepareCampaignHeaderMedia from "./prepareCampaignHeaderMedia";
import { applyApprovalDecision } from "./ResolveCampaignApproval";

const SUBMITTABLE = ["INATIVA", "REPROVADA", "CANCELADA"];

interface Request {
  id: number;
  companyId: number;
  userId: number;
}

// Transforma a campanha escrita na tela em um template da Meta e o submete.
// Erro de preenchimento volta na hora e a campanha continua como estava;
// recusa da Meta vira REPROVADA, com o motivo, e notifica.
const SubmitCampaignApproval = async ({
  id,
  companyId,
  userId
}: Request): Promise<Campaign> => {
  const campaign = await Campaign.findOne({ where: { id, companyId } });

  if (!campaign) throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  if (!campaign.composed || campaign.approvalStatus === "APPROVED") {
    throw new AppError("ERR_CAMPAIGN_NOT_SUBMITTABLE", 409);
  }
  if (!campaign.contactListId) {
    throw new AppError("ERR_CAMPAIGN_CONTACT_LIST_REQUIRED", 400);
  }
  if (
    !campaign.scheduledAt ||
    new Date(campaign.scheduledAt).getTime() <= Date.now()
  ) {
    throw new AppError("ERR_CAMPAIGN_SCHEDULE_REQUIRED", 400);
  }

  const whatsapp = await Whatsapp.findOne({
    where: { id: campaign.whatsappId || 0, companyId, apiMode: "official" }
  });
  if (!whatsapp) throw new AppError("ERR_WAPP_NOT_FOUND", 404);
  if (whatsapp.status !== "CONNECTED") {
    throw new AppError("ERR_WAPP_NOT_INITIALIZED", 400);
  }
  if (!whatsapp.metaWabaId || !whatsapp.metaAccessToken) {
    throw new AppError("ERR_META_CONNECTION_NOT_CONFIGURED", 400);
  }

  const composed = composeCampaignTemplate(campaign.message1);
  // A Meta nao deixa reaproveitar o nome de um template recusado ou apagado.
  const templateName = `campanha_${campaign.id}_${Date.now().toString(36)}`;

  // Reserva antes de qualquer rede: dois cliques nao criam dois templates.
  const [claimed] = await Campaign.update(
    {
      status: "EM_APROVACAO",
      approvalStatus: "PENDING",
      approvalReason: null,
      approvalTemplateId: null,
      approvalRequestedBy: userId,
      approvalRequestedAt: new Date(),
      approvalResolvedAt: null,
      haltReason: null
    },
    { where: { id, companyId, status: { [Op.in]: SUBMITTABLE } } }
  );
  if (!claimed) throw new AppError("ERR_CAMPAIGN_NOT_SUBMITTABLE", 409);

  const previousStatus = campaign.status;
  await campaign.reload();

  try {
    const media = campaign.mediaPath
      ? await prepareCampaignHeaderMedia(campaign.mediaPath, campaign.mediaName)
      : null;

    const components: Record<string, unknown>[] = [];
    if (media) {
      components.push({
        type: "HEADER",
        format: media.headerType,
        example: {
          header_handle: [
            await UploadMetaTemplateSampleService(
              media.content,
              media.mediaName,
              media.mimetype
            )
          ]
        }
      });
    }
    components.push({
      type: "BODY",
      text: composed.body,
      ...(composed.examples.length
        ? { example: { body_text: [composed.examples] } }
        : {})
    });
    if (campaign.optOutButton) {
      components.push({
        type: "BUTTONS",
        buttons: [{ type: "QUICK_REPLY", text: OPT_OUT_BUTTON_TEXT }]
      });
    }

    const { data } = await getMetaGraphApiClient().post(
      `/${whatsapp.metaWabaId}/message_templates`,
      {
        name: templateName,
        language: TEMPLATE_LANGUAGE,
        category: "MARKETING",
        components
      },
      { ...withAuth(whatsapp.metaAccessToken), timeout: 60000 }
    );

    if (!data?.id) throw new MetaGraphApiError("Template id missing");

    await campaign.update({
      approvalTemplateId: String(data.id),
      templateName,
      templateLanguage: TEMPLATE_LANGUAGE,
      templateParams: composed.params,
      templateHeaderType: media?.headerType ?? null,
      ...(media
        ? { mediaPath: media.mediaPath, mediaName: media.mediaName }
        : {})
    });

    // A Meta as vezes decide na propria criacao. A recusa imediata vem sem o
    // motivo, entao fica para a consulta periodica, que o traz.
    if (String(data.status).toUpperCase() === "APPROVED") {
      await applyApprovalDecision(campaign, { status: "APPROVED" });
    }
  } catch (error) {
    if (error instanceof AppError && error.statusCode < 500) {
      // Midia invalida: nada foi para a Meta, volta para o estado anterior.
      await campaign.update({
        status: previousStatus,
        approvalStatus: previousStatus === "REPROVADA" ? "REJECTED" : null
      });
      throw error;
    }

    const graph = error instanceof MetaGraphApiError ? error : null;
    logger.error(
      {
        campaignId: id,
        graphCode: graph?.graphCode,
        graphSubcode: graph?.graphSubcode,
        message: (error as Error)?.message
      },
      "Campaign template submission failed"
    );
    await applyApprovalDecision(campaign, {
      status: "REJECTED",
      reason:
        graph?.userMessage ||
        (graph?.graphCode !== undefined
          ? `SUBMISSION_REFUSED_${graph.graphCode}`
          : "META_UNAVAILABLE")
    });
  }

  await campaign.reload();
  return campaign;
};

export default SubmitCampaignApproval;
