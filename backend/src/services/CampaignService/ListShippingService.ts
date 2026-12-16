import { Op, WhereOptions } from "sequelize";
import Campaign from "../../models/Campaign";
import CampaignShipping from "../../models/CampaignShipping";
import AppError from "../../errors/AppError";

interface Request {
  campaignId: number | string;
  companyId: number;
  status?: string;
  pageNumber?: string | number;
}

const PAGE_SIZE = 50;
const STATUSES = [
  "PREPARING",
  "SENDING",
  "SENT",
  "DELIVERED",
  "READ",
  "FAILED",
  "UNCERTAIN",
  "SKIPPED"
];

// Destinatarios de uma campanha com o desfecho de cada um + contadores por
// estado. Escopado pela empresa: o id da campanha sozinho nao basta.
const ListShippingService = async ({
  campaignId,
  companyId,
  status,
  pageNumber = 1
}: Request) => {
  const campaign = await Campaign.findOne({
    where: { id: campaignId, companyId },
    attributes: ["id", "haltReason"]
  });

  if (!campaign) {
    throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  }

  const where: WhereOptions = { campaignId: campaign.id };
  if (status && STATUSES.includes(status)) {
    Object.assign(where, { status });
  }

  const page = Math.max(Number(pageNumber) || 1, 1);

  const { rows, count } = await CampaignShipping.findAndCountAll({
    where,
    attributes: [
      "id",
      "number",
      "status",
      "failureCode",
      "failureReason",
      "sentAt",
      "readAt",
      "deliveredAt"
    ],
    order: [["id", "ASC"]],
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE
  });

  const grouped = (await CampaignShipping.count({
    where: { campaignId: campaign.id, status: { [Op.ne]: null } },
    group: ["status"]
  })) as unknown as { status: string; count: number }[];

  const counters = Object.fromEntries(
    grouped.map(item => [item.status, Number(item.count)])
  );

  return {
    records: rows,
    count,
    hasMore: count > page * PAGE_SIZE,
    counters,
    haltReason: campaign.haltReason || null
  };
};

export default ListShippingService;
