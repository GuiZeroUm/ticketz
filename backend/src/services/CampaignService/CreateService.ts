import * as Yup from "yup";
import AppError from "../../errors/AppError";
import Campaign, { TemplateParam } from "../../models/Campaign";
import ContactList from "../../models/ContactList";
import Whatsapp from "../../models/Whatsapp";
import assertCampaignConnection from "./assertCampaignConnection";
import assertCampaignContactList from "./assertCampaignContactList";

interface Data {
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
}

const CreateService = async (data: Data): Promise<Campaign> => {
  const { name } = data;

  const ticketnoteSchema = Yup.object().shape({
    name: Yup.string()
      .min(3, "ERR_CAMPAIGN_INVALID_NAME")
      .required("ERR_CAMPAIGN_REQUIRED")
  });

  try {
    await ticketnoteSchema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const official = await assertCampaignConnection(data);
  await assertCampaignContactList(data);

  // Cabecalho vem do template aprovado, nunca do corpo da requisicao.
  data.templateHeaderType = official?.headerType ?? null;

  if (data.scheduledAt != null) {
    data.status = "PROGRAMADA";
  }

  // O motivo de parada e gravado so pelo sistema.
  delete (data as { haltReason?: string }).haltReason;

  const record = await Campaign.create(data);

  await record.reload({
    include: [
      { model: ContactList },
      { model: Whatsapp, attributes: ["id", "name"] }
    ]
  });

  return record;
};

export default CreateService;
