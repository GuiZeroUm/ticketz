import { Op } from "sequelize";
import Campaign from "../../models/Campaign";
import { ApprovalNotice, toApprovalNotice } from "./NotifyCampaignApproval";

const NOTICE_DAYS = 7;

interface Request {
  companyId: number;
  userId: number;
  isAdmin: boolean;
}

// Resultados recentes da Meta, para avisar quem nao estava com o sistema
// aberto na hora da decisao.
const ListApprovalNotices = async ({
  companyId,
  userId,
  isAdmin
}: Request): Promise<ApprovalNotice[]> => {
  const campaigns = await Campaign.findAll({
    where: {
      companyId,
      composed: true,
      approvalStatus: { [Op.in]: ["APPROVED", "REJECTED"] },
      approvalResolvedAt: {
        [Op.gte]: new Date(Date.now() - NOTICE_DAYS * 24 * 60 * 60 * 1000)
      },
      ...(isAdmin ? {} : { approvalRequestedBy: userId })
    },
    order: [["approvalResolvedAt", "DESC"]],
    limit: 10
  });

  return campaigns.map(toApprovalNotice);
};

export default ListApprovalNotices;
