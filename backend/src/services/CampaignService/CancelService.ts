import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";
import CampaignShipping from "../../models/CampaignShipping";
import { campaignQueue } from "../../queues/campaign";

export async function CancelService(id: number, companyId: number) {
  const campaign = await Campaign.findOne({ where: { id, companyId } });

  if (!campaign) {
    throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  }

  await campaign.update({ status: "CANCELADA" });

  const recordsToCancel = await CampaignShipping.findAll({
    where: {
      campaignId: campaign.id,
      jobId: { [Op.not]: null },
      deliveredAt: null
    }
  });

  const promises = [];

  // eslint-disable-next-line no-restricted-syntax
  for (const record of recordsToCancel) {
    const job = await campaignQueue.getJob(+record.jobId);
    // O job pode ja ter terminado ou estar em execucao (o proprio despacho que
    // para a campanha por qualidade/erro): remover um job travado lanca, e
    // isso nao pode impedir o cancelamento dos demais.
    if (job) promises.push(job.remove().catch(() => undefined));
  }

  await Promise.all(promises);
}
