import ApplyMetaShippingStatus from "../CampaignService/ApplyMetaShippingStatus";
import { handleTemplateStatusWebhook } from "../CampaignService/ResolveCampaignApproval";
import { runtimeOwnsCompany } from "../../helpers/tenantRuntime";
import Whatsapp from "../../models/Whatsapp";
import Message from "../../models/Message";
import { logger } from "../../utils/logger";
import { getIO } from "../../libs/socket";
import HandleMetaInboundMessageService from "./HandleMetaInboundMessageService";
import { logMetaWebhookProcessed } from "./metaLatency";

// Mesma escala que MessagesList usa pra renderizar os checks (1=pendente,
// 2=enviado, 3=entregue, 4=lido/azul) - precisa bater com o que o Baileys
// grava em wbotMessageListener, nao com o enum bruto da Graph API.
const STATUS_TO_ACK: Record<string, number> = {
  sent: 2,
  delivered: 3,
  read: 4,
  failed: -1
};

// Entrada unica pro POST do webhook, ja com a assinatura validada pelo
// controller. Roda fora do ciclo request/response (fire-and-forget a partir
// do controller) pra nao segurar a resposta 200 que a Meta exige rapido.
const ProcessMetaWebhookEventService = async (payload: any): Promise<void> => {
  const entries = payload?.entry || [];

  for (const entry of entries) {
    for (const change of entry.changes || []) {
      const value = change.value;

      if (change.field === "message_template_status_update") {
        try {
          await handleTemplateStatusWebhook(value?.message_template_id);
        } catch (err) {
          logger.warn(
            { message: (err as Error)?.message },
            "Template status webhook failed; the periodic check will retry"
          );
        }
        continue;
      }

      const phoneNumberId = value?.metadata?.phone_number_id;

      if (!phoneNumberId) continue;

      const whatsapp = await Whatsapp.findOne({
        where: { metaPhoneNumberId: phoneNumberId, apiMode: "official" }
      });

      if (!whatsapp || !runtimeOwnsCompany(whatsapp.companyId)) {
        logger.warn(
          { phoneNumberId },
          "Meta webhook event for unknown phoneNumberId, ignoring"
        );
        continue;
      }

      // Desconectar era so cosmetico: a conexao seguia criando ticket e
      // reabrindo conversa. So DISCONNECTED barra - qualquer outro status
      // segue processando, pra nunca perder mensagem por um estado inesperado.
      if (whatsapp.status === "DISCONNECTED") {
        logger.warn(
          { whatsappId: whatsapp.id, phoneNumberId },
          "Meta webhook event for a disconnected connection, ignoring"
        );
        continue;
      }

      const contacts = value?.contacts || [];
      const field = change.field || "messages";
      const messages = value?.messages || [];

      const messagesStartedAt = Date.now();
      let messagesOk = true;
      for (const message of messages) {
        const metaContact = contacts.find((c: any) => c.wa_id === message.from);
        try {
          await HandleMetaInboundMessageService(whatsapp, metaContact, message);
        } catch (err) {
          messagesOk = false;
          logger.error(
            { err, whatsappId: whatsapp.id, messageId: message.id },
            "Failed to process Meta inbound message"
          );
        }
      }
      if (messages.length) {
        logMetaWebhookProcessed({
          field,
          kind: "messages",
          itemCount: messages.length,
          startedAt: messagesStartedAt,
          ok: messagesOk
        });
      }

      const statuses = value?.statuses || [];
      const statusesStartedAt = Date.now();
      let statusesOk = true;
      for (const status of statuses) {
        const ack = STATUS_TO_ACK[status.status];

        // A Meta so conta o motivo real da falha aqui (131047 = fora da
        // janela de 24h, 132xxx = problema no template). Descartar
        // `status.errors` deixava o atendente sem nenhuma pista de por que a
        // mensagem nao chegou.
        if (status.errors?.length) {
          logger.warn(
            {
              wamid: status.id,
              recipient: status.recipient_id,
              whatsappId: whatsapp.id,
              graphErrors: status.errors.map((error: any) => ({
                code: error.code,
                title: error.title,
                details: error.error_data?.details
              }))
            },
            "Meta reported a delivery failure"
          );
        }

        // Mensagens de campanha nao tem linha em Messages: o recibo atualiza o
        // destinatario da campanha (escopado pela empresa da conexao).
        try {
          if (await ApplyMetaShippingStatus(whatsapp.companyId, status)) {
            continue;
          }
        } catch (err) {
          statusesOk = false;
          logger.error(
            { err, wamid: status.id },
            "Failed to update campaign shipping status"
          );
        }

        if (ack === undefined) continue;
        try {
          // Escopado pela empresa da conexao: a busca so pelo wamid alcancava
          // mensagem de qualquer outro tenant.
          const messageToUpdate = await Message.findOne({
            where: { id: status.id, companyId: whatsapp.companyId }
          });
          // Falha (ack -1) sempre se aplica; so a regressao de um ack
          // positivo (ex: "delivered" chegando depois de "read") e ignorada.
          if (!messageToUpdate || (ack > 0 && ack <= messageToUpdate.ack)) {
            continue;
          }

          await messageToUpdate.update({ ack });

          // Sem isso o front so pega o ack novo num refresh manual - o
          // Baileys (handleMsgAck) sempre emite esse mesmo evento.
          getIO()
            .to(messageToUpdate.ticketId.toString())
            .emit(`company-${messageToUpdate.companyId}-appMessage`, {
              action: "update",
              message: messageToUpdate
            });
        } catch (err) {
          statusesOk = false;
          logger.error(
            { err, wamid: status.id },
            "Failed to update Meta message delivery status"
          );
        }
      }
      if (statuses.length) {
        logMetaWebhookProcessed({
          field,
          kind: "statuses",
          itemCount: statuses.length,
          startedAt: statusesStartedAt,
          ok: statusesOk
        });
      }
    }
  }
};

export default ProcessMetaWebhookEventService;
