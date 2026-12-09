import { omit } from "lodash";
import AppError from "../../errors/AppError";
import Campaign from "../../models/Campaign";
import ContactList from "../../models/ContactList";
import Whatsapp from "../../models/Whatsapp";
import assertCampaignConnection from "./assertCampaignConnection";
import assertCampaignContactList from "./assertCampaignContactList";

interface Data {
  id: number;
  name: string;
  status: string;
  confirmation: boolean;
  scheduledAt: Date;
  companyId: number;
  contactListId: number;
  whatsappId?: number | null;
  message1?: string;
  message2?: string;
  message3?: string;
  message4?: string;
  message5?: string;
  confirmationMessage1?: string;
  confirmationMessage2?: string;
  confirmationMessage3?: string;
  confirmationMessage4?: string;
  confirmationMessage5?: string;
  mediaPath?: string;
  mediaName?: string;
}

const UpdateService = async (data: Data): Promise<Campaign> => {
  const { id, companyId } = data;

  const record = await Campaign.findOne({ where: { id, companyId } });

  if (!record) {
    throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  }

  await assertCampaignContactList(data);

  if (["INATIVA", "PROGRAMADA", "CANCELADA"].indexOf(data.status) === -1) {
    throw new AppError(
      "Só é permitido alterar campanha Inativa e Programada",
      400
    );
  }

  // Sem whatsappId no corpo, confere a conexão já gravada; whatsappId: null
  // no corpo limpa a conexão e não precisa de conferência.
  const connectionId =
    data.whatsappId === null
      ? undefined
      : (data.whatsappId ?? record.whatsappId);

  await assertCampaignConnection({
    whatsappId: connectionId,
    companyId: data.companyId ?? record.companyId
  });

  if (data.scheduledAt != null && data.status === "INATIVA") {
    data.status = "PROGRAMADA";
  }

  // mídia só é definida pelo upload da campanha
  const fields = omit(data, ["mediaPath", "mediaName"]);

  await record.update(fields);

  await record.reload({
    include: [
      { model: ContactList },
      { model: Whatsapp, attributes: ["id", "name"] }
    ]
  });

  return record;
};

export default UpdateService;
