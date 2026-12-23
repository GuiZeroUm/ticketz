import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";
import { campaignQueue } from "../../queues/campaign";

export async function RestartService(id: number, companyId: number) {
  const campaign = await Campaign.findOne({ where: { id, companyId } });

  if (!campaign) {
    throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  }

  // Escrita na tela e ainda sem aprovacao: nao ha template para enviar.
  if (campaign.composed && campaign.approvalStatus !== "APPROVED") {
    throw new AppError("ERR_META_TEMPLATE_NOT_APPROVED", 400);
  }

  await campaign.update({ status: "EM_ANDAMENTO", haltReason: null });

  await campaignQueue.add("ProcessCampaign", {
    id: campaign.id,
    delay: 3000
  });
}
