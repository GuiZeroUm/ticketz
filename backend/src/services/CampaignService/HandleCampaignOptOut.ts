import CampaignOptOut from "../../models/CampaignOptOut";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import { postMetaText } from "../MetaWhatsAppServices/SendMetaTextMessageService";
import { optOutKey } from "./OfficialCampaignDispatch";

// Payload do botao de resposta rapida do template de campanha. A Meta devolve
// `button.payload` (quando o payload foi definido no envio) e sempre
// `button.text` (o rotulo), entao os dois sao aceitos.
export const OPT_OUT_PAYLOAD = "CAMPAIGN_OPT_OUT";

// Comparacao de mensagem INTEIRA (nao "contem"): "quero sair do plano" nao pode
// descadastrar ninguem, e dentro de um atendimento aberto o texto livre
// continua sendo conversa.
const OPT_OUT_TEXTS = [
  "sair",
  "parar",
  "stop",
  "descadastrar",
  "nao quero receber",
  "nao quero mais receber"
];

const normalize = (value: unknown): string =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export interface OptOutCandidate {
  type?: string;
  text?: { body?: string };
  button?: { payload?: string; text?: string };
}

export const isCampaignOptOut = (message: OptOutCandidate): boolean => {
  if (message.type === "button") {
    return (
      message.button?.payload === OPT_OUT_PAYLOAD ||
      OPT_OUT_TEXTS.includes(normalize(message.button?.text))
    );
  }

  if (message.type === "text") {
    return OPT_OUT_TEXTS.includes(normalize(message.text?.body));
  }

  return false;
};

const CONFIRMATION =
  process.env.CAMPAIGN_OPT_OUT_REPLY ||
  "Pronto, você não receberá mais mensagens de campanha por aqui. Se precisar de atendimento, é só escrever.";

// Registra o descadastro (idempotente) e confirma ao cliente. A confirmacao e
// texto livre e cabe na janela de 24 h que a propria mensagem do cliente abriu.
const HandleCampaignOptOut = async (
  whatsapp: Whatsapp,
  from: string
): Promise<void> => {
  const key = optOutKey(from);
  if (!key) return;

  await CampaignOptOut.findOrCreate({
    where: { companyId: whatsapp.companyId, number: key },
    defaults: { companyId: whatsapp.companyId, number: key, source: "inbound" }
  });

  try {
    await postMetaText(whatsapp, from, CONFIRMATION);
  } catch (error) {
    // O descadastro ja esta gravado; falhar a confirmacao nao desfaz.
    logger.warn(
      { whatsappId: whatsapp.id, message: (error as Error)?.message },
      "Could not send campaign opt-out confirmation"
    );
  }
};

export default HandleCampaignOptOut;
