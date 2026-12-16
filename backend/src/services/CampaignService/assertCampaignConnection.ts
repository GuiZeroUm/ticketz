import AppError from "../../errors/AppError";
import Whatsapp from "../../models/Whatsapp";
import { TemplateParam } from "../../models/Campaign";
import ListCampaignTemplatesService from "../MetaWhatsAppServices/ListCampaignTemplatesService";

interface Data {
  whatsappId?: number;
  companyId?: number;
  confirmation?: boolean;
  templateName?: string | null;
  templateLanguage?: string | null;
  templateParams?: TemplateParam[] | null;
}

const PARAM_SOURCES = ["fixed", "name", "number", "email"];

// Campanha e mensagem iniciada pela empresa: na Cloud API oficial so passa
// como template aprovado. Para conexao oficial, valida ao SALVAR que o template
// existe, esta aprovado, e suportado e que as variaveis batem - antes, a
// campanha ficava EM_ANDAMENTO sem enviar nada e o motivo so aparecia horas
// depois. Devolve o tipo de cabecalho do template (a fonte e o servidor, nunca
// o cliente) ou null para conexoes Baileys.
const assertCampaignConnection = async (
  data: Data
): Promise<{ headerType: string | null } | null> => {
  if (!data.whatsappId) return null;

  const connection = await Whatsapp.findOne({
    where: { id: data.whatsappId, companyId: data.companyId }
  });

  if (!connection || connection.apiMode !== "official") return null;

  if (connection.status !== "CONNECTED") {
    throw new AppError("ERR_WAPP_NOT_INITIALIZED", 400);
  }

  if (!data.templateName || !data.templateLanguage) {
    throw new AppError("ERR_CAMPAIGN_TEMPLATE_REQUIRED", 400);
  }

  // O fluxo "responda para confirmar" depende de texto livre e nao existe na
  // API oficial; botoes de resposta rapida do template fazem esse papel.
  if (data.confirmation) {
    throw new AppError("ERR_CAMPAIGN_CONFIRMATION_OFFICIAL", 400);
  }

  const templates = await ListCampaignTemplatesService(connection);
  const template = templates.find(
    item =>
      item.name === data.templateName && item.language === data.templateLanguage
  );

  if (!template) {
    throw new AppError("ERR_META_TEMPLATE_NOT_APPROVED", 400);
  }

  if (!template.supported) {
    throw new AppError("ERR_CAMPAIGN_TEMPLATE_UNSUPPORTED", 400);
  }

  const params = data.templateParams || [];

  if (
    params.length !== template.variables ||
    params.some(
      param =>
        !PARAM_SOURCES.includes(param?.source) ||
        (param.source === "fixed" && !String(param.value || "").trim())
    )
  ) {
    throw new AppError("ERR_CAMPAIGN_TEMPLATE_PARAMS", 400);
  }

  const mediaHeader = ["IMAGE", "VIDEO", "DOCUMENT"].includes(
    template.headerType || ""
  );

  return { headerType: mediaHeader ? template.headerType : null };
};

export default assertCampaignConnection;
