import { Op } from "sequelize";
import { getIO } from "../../libs/socket";
import Campaign from "../../models/Campaign";
import User from "../../models/User";
import { logger } from "../../utils/logger";
import SendPushNotificationService from "../PushNotificationServices/SendPushNotificationService";

export type ApprovalOutcome = "APPROVED" | "APPROVED_LATE" | "REJECTED";

export interface ApprovalNotice {
  id: number;
  name: string;
  outcome: ApprovalOutcome;
  reason: string | null;
  scheduledAt: Date | null;
  requestedBy: number | null;
  resolvedAt: Date;
}

// Aprovada mas sem agendamento valido: o horario passou enquanto a Meta
// analisava e a campanha espera uma nova data.
export const outcomeOf = (campaign: Campaign): ApprovalOutcome => {
  if (campaign.approvalStatus === "REJECTED") return "REJECTED";
  return campaign.status === "INATIVA" ? "APPROVED_LATE" : "APPROVED";
};

export const toApprovalNotice = (campaign: Campaign): ApprovalNotice => ({
  id: campaign.id,
  name: campaign.name,
  outcome: outcomeOf(campaign),
  reason: campaign.approvalReason || null,
  scheduledAt: campaign.scheduledAt || null,
  requestedBy: campaign.approvalRequestedBy || null,
  resolvedAt: campaign.approvalResolvedAt
});

const PUSH_TEXT: Record<ApprovalOutcome, string> = {
  APPROVED: "Aprovada pela Meta e agendada.",
  APPROVED_LATE: "Aprovada pela Meta, mas o horário passou. Escolha outro.",
  REJECTED: "Reprovada pela Meta. Abra a campanha para ver o motivo."
};

// Avisa quem enviou para aprovacao e os administradores: na hora, pela tela
// aberta, e por push quando o servidor tem push configurado. Quem estava fora
// recebe ao entrar (ListApprovalNotices).
const NotifyCampaignApproval = async (campaign: Campaign): Promise<void> => {
  const notice = toApprovalNotice(campaign);
  const channel = `company-${campaign.companyId}-campaign`;
  const room = getIO().to(`company-${campaign.companyId}-mainchannel`);

  room.emit(channel, { action: "approval", notice });
  room.emit(channel, { action: "update", record: campaign });

  try {
    const users = await User.findAll({
      where: {
        companyId: campaign.companyId,
        [Op.or]: [
          { profile: "admin" },
          { id: campaign.approvalRequestedBy || 0 }
        ]
      },
      attributes: ["id"]
    });
    await SendPushNotificationService({
      userIds: users.map(user => user.id),
      companyId: campaign.companyId,
      payload: {
        title: campaign.name,
        body: PUSH_TEXT[notice.outcome],
        tag: `campaign-approval-${campaign.id}`,
        url: "/campaigns"
      }
    });
  } catch (error) {
    logger.warn(
      { campaignId: campaign.id, message: (error as Error)?.message },
      "Could not push campaign approval notice"
    );
  }
};

export default NotifyCampaignApproval;
