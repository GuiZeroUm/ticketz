import AppError from "../../errors/AppError";
import Campaign, { TemplateParam } from "../../models/Campaign";
import ContactList from "../../models/ContactList";
import Whatsapp from "../../models/Whatsapp";
import assertCampaignConnection from "./assertCampaignConnection";
import assertCampaignContactList from "./assertCampaignContactList";
import {
  composedUpdateData,
  normalizeSendWindow,
  stripSystemFields
} from "./composedCampaignData";

interface Data {
  id: number;
  name: string;
  status: string;
  confirmation: boolean;
  scheduledAt: Date;
  companyId: number;
  contactListId: number;
  whatsappId?: number;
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
  templateName?: string;
  templateLanguage?: string;
  templateParams?: TemplateParam[];
  templateHeaderType?: string;
  composed?: boolean;
  optOutButton?: boolean;
  sendWindowMinutes?: number | null;
}

const UpdateService = async (data: Data): Promise<Campaign> => {
  const { id, companyId } = data;

  const record = await Campaign.findOne({ where: { id, companyId } });

  if (!record) {
    throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  }

  await assertCampaignContactList(data);

  if (record.composed) {
    await record.update(await composedUpdateData(record, data));
    await record.reload({
      include: [
        { model: ContactList },
        { model: Whatsapp, attributes: ["id", "name"] }
      ]
    });
    return record;
  }

  if (["INATIVA", "PROGRAMADA", "CANCELADA"].indexOf(data.status) === -1) {
    throw new AppError(
      "Só é permitido alterar campanha Inativa e Programada",
      400
    );
  }

  const official = await assertCampaignConnection({
    whatsappId: data.whatsappId,
    companyId: data.companyId,
    confirmation: data.confirmation,
    templateName: data.templateName,
    templateLanguage: data.templateLanguage,
    templateParams: data.templateParams
  });

  // Cabecalho vem do template aprovado, nunca do corpo da requisicao.
  data.templateHeaderType = official?.headerType ?? null;

  if (data.scheduledAt != null && data.status === "INATIVA") {
    data.status = "PROGRAMADA";
  }

  data.sendWindowMinutes = normalizeSendWindow(data.sendWindowMinutes);
  data.composed = false;

  await record.update(stripSystemFields(data));

  await record.reload({
    include: [
      { model: ContactList },
      { model: Whatsapp, attributes: ["id", "name"] }
    ]
  });

  return record;
};

export default UpdateService;
