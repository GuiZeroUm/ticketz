import Queue from "../../models/Queue";
import Ticket from "../../models/Ticket";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import { logger } from "../../utils/logger";

// Botao "Quero meu acesso" do template de campanha. Igual ao descadastro, a Meta
// devolve `button.text` sempre e `button.payload` so quando foi definido.
export const ACCESS_REQUEST_PAYLOAD = "CAMPAIGN_ACCESS_REQUEST";

// Fila (id) que atende quem tocou no botao, por empresa. Sem a configuracao o
// comportamento nao muda e o cliente cai no fluxo normal de filas.
export const ACCESS_QUEUE_SETTING = "campaignAccessQueueId";

const ACCESS_REQUEST_TEXTS = ["quero meu acesso"];

const normalize = (value: unknown): string =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export interface AccessRequestCandidate {
  type?: string;
  button?: { payload?: string; text?: string };
}

// Somente o toque no botao: a mesma frase digitada em atendimento aberto e
// conversa comum e nao pode mover o ticket de fila.
export const isCampaignAccessRequest = (
  message: AccessRequestCandidate
): boolean =>
  message.type === "button" &&
  (message.button?.payload === ACCESS_REQUEST_PAYLOAD ||
    ACCESS_REQUEST_TEXTS.includes(normalize(message.button?.text)));

// Coloca o ticket direto na fila configurada, sem o menu de setores. So age em
// ticket sem fila e sem atendente: quem ja esta sendo atendido continua com
// quem o atende.
const RouteCampaignAccessRequest = async (
  ticket: Ticket,
  companyId: number
): Promise<boolean> => {
  if (ticket.userId || ticket.queueId) return false;

  try {
    const configured = Number(
      await GetCompanySetting(companyId, ACCESS_QUEUE_SETTING, "")
    );
    if (!Number.isInteger(configured) || configured <= 0) return false;

    const queue = await Queue.findOne({ where: { id: configured, companyId } });
    if (!queue) {
      logger.warn(
        { companyId, queueId: configured },
        "campaign access queue not found for company"
      );
      return false;
    }

    await ticket.update({ queueId: queue.id, chatbot: false });
    ticket.$set("queue", queue);
    return true;
  } catch (error) {
    // Falhar aqui nao pode perder a mensagem do cliente: ela segue pelo fluxo
    // normal de filas.
    logger.error(
      { error, ticketId: ticket.id },
      "could not route campaign access request"
    );
    return false;
  }
};

export default RouteCampaignAccessRequest;
