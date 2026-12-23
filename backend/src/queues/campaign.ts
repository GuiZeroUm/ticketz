import Queue from "bull";
import moment from "moment";
import { Op, QueryTypes } from "sequelize";
import { isEmpty, isNil, isArray } from "lodash";
import path from "path";
import { AnyMessageContent } from "libzapitu-rf";
import Campaign from "../models/Campaign";
import ContactList from "../models/ContactList";
import ContactListItem from "../models/ContactListItem";
import CampaignSetting from "../models/CampaignSetting";
import CampaignShipping from "../models/CampaignShipping";
import Whatsapp from "../models/Whatsapp";
import { getMessageFileOptions } from "../services/WbotServices/SendWhatsAppMedia";
import { getIO } from "../libs/socket";
import ShowService from "../services/CampaignService/ShowService";
import { CancelService } from "../services/CampaignService/CancelService";
import dispatchOfficialCampaignMessage, {
  TERMINAL_STATUSES
} from "../services/CampaignService/OfficialCampaignDispatch";
import {
  refreshBeforeCampaign,
  refreshDueContactLists
} from "../services/ContactListService/RefreshContactList";
import { pollCampaignApprovals } from "../services/CampaignService/ResolveCampaignApproval";
import sequelize from "../database";
import { logger } from "../utils/logger";
import { randomValue } from "../helpers/randomValue";
import { parseToMilliseconds } from "../helpers/parseToMilliseconds";
import normalizePhone from "../helpers/NormalizePhone";
import GetWhatsappWbot from "../helpers/GetWhatsappWbot";
import OutOfTicketMessage from "../models/OutOfTicketMessages";
import { Session } from "../libs/wbot";
import { getJidOf } from "../services/WbotServices/getJidOf";
import {
  runtimeOwnsCompany,
  runtimeQueueOptions
} from "../helpers/tenantRuntime";

const connection = process.env.REDIS_URI || "";
export const campaignQueue = new Queue(
  "CampaignQueue",
  connection,
  runtimeQueueOptions()
);

interface ProcessCampaignData {
  id: number;
  delay: number;
}

interface DispatchCampaignData {
  campaignId: number;
  campaignShippingId: number;
  contactListItemId: number;
}

// Um worker que cai entre gravar SENDING e receber a resposta da Meta deixa o
// destinatario preso em SENDING. Nao ha como saber se a mensagem saiu, entao
// vira UNCERTAIN (nunca reenviado sozinho) e fica visivel no relatorio.
async function recoverStuckOfficialShipments() {
  const stuck: { id: number; companyId: number }[] = await sequelize.query(
    `select s.id, c."companyId" from "CampaignShipping" s
       join "Campaigns" c on c.id = s."campaignId"
      where s.status = 'SENDING' and s."updatedAt" < now() - interval '10 minutes'`,
    { type: QueryTypes.SELECT }
  );

  const ids = stuck
    .filter(item => runtimeOwnsCompany(item.companyId))
    .map(item => item.id);

  if (!ids.length) return;

  await CampaignShipping.update(
    { status: "UNCERTAIN", failureReason: "INTERRUPTED_WHILE_SENDING" },
    { where: { id: { [Op.in]: ids }, status: "SENDING" } }
  );
  logger.warn(
    { count: ids.length },
    "Official campaign sends marked UNCERTAIN"
  );
}

async function handleVerifyCampaigns() {
  await recoverStuckOfficialShipments().catch(err =>
    logger.error({ message: err?.message }, "Error recovering stuck sends")
  );

  // Sem esperar: atualizar listas grandes nao pode atrasar os agendamentos.
  refreshDueContactLists().catch(err =>
    logger.error({ message: err?.message }, "Error refreshing contact lists")
  );

  // Antes da busca abaixo: o que a Meta acabou de aprovar ja entra nesta rodada.
  await pollCampaignApprovals().catch(err =>
    logger.error({ message: err?.message }, "Error polling approvals")
  );

  /**
   * @todo
   * Implementar filtro de campanhas
   */
  const campaigns: { id: number; companyId: number; scheduledAt: string }[] =
    await sequelize.query(
      `select id, "companyId", "scheduledAt" from "Campaigns" c
    where "scheduledAt" between now() and now() + '1 hour'::interval and status = 'PROGRAMADA'`,
      { type: QueryTypes.SELECT }
    );

  if (campaigns.length) {
    logger.info(`Campanhas encontradas: ${campaigns.length}`);
  }
  campaigns.forEach(campaign => {
    if (!runtimeOwnsCompany(campaign.companyId)) return;
    try {
      const now = moment();
      const scheduledAt = moment(campaign.scheduledAt);
      const delay = scheduledAt.diff(now, "milliseconds");
      logger.info(
        `Campanha enviada para a fila de processamento: Campanha=${campaign.id}, Delay Inicial=${delay}`
      );
      campaignQueue.add(
        "ProcessCampaign",
        {
          id: campaign.id,
          delay
        },
        {
          removeOnComplete: true
        }
      );
    } catch (err) {
      logger.error({ message: err?.message }, "Error verifying campaigns");
    }
  });
}

async function getCampaign(id: number) {
  return Campaign.findByPk(id, {
    include: [
      {
        model: ContactList,
        as: "contactList",
        attributes: ["id", "name"],
        include: [
          {
            model: ContactListItem,
            as: "contacts",
            attributes: ["id", "name", "number", "email", "isWhatsappValid"],
            where: { isWhatsappValid: true }
          }
        ]
      },
      {
        model: Whatsapp,
        as: "whatsapp",
        attributes: ["id", "name"]
      }
    ]
  });
}

async function getSettings(campaign) {
  const settings = await CampaignSetting.findAll({
    where: { companyId: campaign.companyId },
    attributes: ["key", "value"]
  });

  let messageInterval = 20;
  let longerIntervalAfter = 20;
  let greaterInterval = 60;
  let variables: any[] = [];

  settings.forEach(setting => {
    if (setting.key === "messageInterval") {
      messageInterval = JSON.parse(setting.value);
    }
    if (setting.key === "longerIntervalAfter") {
      longerIntervalAfter = JSON.parse(setting.value);
    }
    if (setting.key === "greaterInterval") {
      greaterInterval = JSON.parse(setting.value);
    }
    if (setting.key === "variables") {
      variables = JSON.parse(setting.value);
    }
  });

  return {
    messageInterval,
    longerIntervalAfter,
    greaterInterval,
    variables
  };
}

function getCampaignValidMessages(campaign) {
  const messages = [];

  if (!isEmpty(campaign.message1) && !isNil(campaign.message1)) {
    messages.push(campaign.message1);
  }

  if (!isEmpty(campaign.message2) && !isNil(campaign.message2)) {
    messages.push(campaign.message2);
  }

  if (!isEmpty(campaign.message3) && !isNil(campaign.message3)) {
    messages.push(campaign.message3);
  }

  if (!isEmpty(campaign.message4) && !isNil(campaign.message4)) {
    messages.push(campaign.message4);
  }

  if (!isEmpty(campaign.message5) && !isNil(campaign.message5)) {
    messages.push(campaign.message5);
  }

  return messages;
}

function getCampaignValidConfirmationMessages(campaign) {
  const messages = [];

  if (
    !isEmpty(campaign.confirmationMessage1) &&
    !isNil(campaign.confirmationMessage1)
  ) {
    messages.push(campaign.confirmationMessage1);
  }

  if (
    !isEmpty(campaign.confirmationMessage2) &&
    !isNil(campaign.confirmationMessage2)
  ) {
    messages.push(campaign.confirmationMessage2);
  }

  if (
    !isEmpty(campaign.confirmationMessage3) &&
    !isNil(campaign.confirmationMessage3)
  ) {
    messages.push(campaign.confirmationMessage3);
  }

  if (
    !isEmpty(campaign.confirmationMessage4) &&
    !isNil(campaign.confirmationMessage4)
  ) {
    messages.push(campaign.confirmationMessage4);
  }

  if (
    !isEmpty(campaign.confirmationMessage5) &&
    !isNil(campaign.confirmationMessage5)
  ) {
    messages.push(campaign.confirmationMessage5);
  }

  return messages;
}

function getProcessedMessage(msg: string, variables: any[], contact: any) {
  let finalMessage = msg;

  if (finalMessage.includes("{nome}")) {
    finalMessage = finalMessage.replace(/{nome}/g, contact.name);
  }

  if (finalMessage.includes("{email}")) {
    finalMessage = finalMessage.replace(/{email}/g, contact.email);
  }

  if (finalMessage.includes("{numero}")) {
    finalMessage = finalMessage.replace(/{numero}/g, contact.number);
  }

  variables.forEach(variable => {
    if (finalMessage.includes(`{${variable.key}}`)) {
      const regex = new RegExp(`{${variable.key}}`, "g");
      finalMessage = finalMessage.replace(regex, variable.value);
    }
  });

  return finalMessage;
}

async function verifyAndFinalizeCampaign(campaign: Campaign) {
  const data = await ShowService(campaign.id, campaign.companyId);

  // Oficial: encerra quando todo destinatario tem desfecho (enviado, falhou,
  // incerto ou pulado). So "entregues" deixaria a campanha EM_ANDAMENTO para
  // sempre se um numero for invalido ou estiver descadastrado.
  const finished = campaign.templateName
    ? await CampaignShipping.count({
        where: {
          campaignId: campaign.id,
          status: { [Op.in]: TERMINAL_STATUSES }
        },
        // So quem ainda esta na lista, que e o que `valids` conta.
        include: [
          {
            model: ContactListItem,
            as: "contact",
            attributes: [],
            required: true,
            where: {
              contactListId: campaign.contactListId,
              isWhatsappValid: true
            }
          }
        ]
      })
    : data.delivered;

  if (data.valids === finished) {
    await campaign.update({ status: "FINALIZADA", completedAt: moment() });
  }

  const io = getIO();
  io.to(`company-${campaign.companyId}-mainchannel`).emit(
    `company-${campaign.companyId}-campaign`,
    data
  );
}

async function prepareContact(
  campaign: Campaign,
  variables: any[],
  contact: ContactListItem,
  delay: number,
  messages: string | any[],
  confirmationMessages: string | any[]
): Promise<boolean> {
  const campaignShipping: any = {};
  campaignShipping.number = contact.number.endsWith("@lid")
    ? contact.number
    : normalizePhone(contact.number).phone;
  campaignShipping.contactId = contact.id;
  campaignShipping.campaignId = campaign.id;
  // Oficial: o registro nasce PREPARING. Em reprocessamento (restart) o estado
  // de um registro ja existente nunca e sobrescrito, senao FAILED/UNCERTAIN
  // voltariam a ser enviados.
  const officialStatus = campaign.templateName ? "PREPARING" : undefined;

  if (campaign.templateName) {
    // CampaignShipping.message e NOT NULL; no envio oficial nao ha texto
    // livre, entao registra qual template foi enviado.
    campaignShipping.message = `[template] ${campaign.templateName}`;
  } else if (messages.length) {
    const radomIndex = randomValue(0, messages.length);
    const message = getProcessedMessage(
      messages[radomIndex],
      variables,
      contact
    );
    campaignShipping.message = `${message}`;
  }

  if (campaign.confirmation) {
    if (confirmationMessages.length) {
      const radomIndex = randomValue(0, confirmationMessages.length);
      const message = getProcessedMessage(
        confirmationMessages[radomIndex],
        variables,
        contact
      );
      campaignShipping.confirmationMessage = `${message}`;
    }
  }

  const [record, created] = await CampaignShipping.findOrCreate({
    where: {
      campaignId: campaignShipping.campaignId,
      contactId: campaignShipping.contactId
    },
    defaults: { ...campaignShipping, status: officialStatus }
  });

  if (campaign.templateName && record.status !== "PREPARING") return false;

  if (
    !created &&
    record.deliveredAt === null &&
    record.confirmationRequestedAt === null
  ) {
    record.set(campaignShipping);
    await record.save();
  }

  if (record.deliveredAt === null && record.confirmationRequestedAt === null) {
    const nextJob = await campaignQueue.add(
      "DispatchCampaign",
      {
        campaignId: campaign.id,
        campaignShippingId: record.id,
        contactListItemId: contact.id
      },
      {
        delay
      }
    );

    await record.update({ jobId: `${nextJob.id}` });
    return true;
  }

  return false;
}

// A lista pode ter mudado entre o cancelamento e a retomada. Quem saiu e voltou
// tem um item novo; religar o envio antigo a ele evita mandar de novo.
async function relinkRemovedContacts(
  campaign: Campaign,
  contacts: ContactListItem[]
) {
  const orphans = await CampaignShipping.findAll({
    where: { campaignId: campaign.id, contactId: null },
    attributes: ["id", "number"]
  });
  if (!orphans.length) return;

  const byNumber = new Map(orphans.map(item => [item.number, item]));
  await Promise.all(
    contacts.map(contact => {
      const orphan = byNumber.get(normalizePhone(contact.number).phone);
      return orphan ? orphan.update({ contactId: contact.id }) : null;
    })
  );
}

// Com janela definida, os envios que faltam sao distribuidos por igual ao
// longo dela. Conta so os que faltam: ao retomar, os ja enviados nao podem
// deixar buracos na distribuicao.
async function windowStep(
  campaign: Campaign,
  total: number
): Promise<number | null> {
  if (!campaign.sendWindowMinutes) return null;

  const done = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      [Op.or]: [
        { status: { [Op.in]: TERMINAL_STATUSES } },
        { deliveredAt: { [Op.ne]: null } }
      ]
    }
  });

  return (campaign.sendWindowMinutes * 60000) / Math.max(total - done, 1);
}

async function handleProcessCampaign(job) {
  try {
    const { id }: ProcessCampaignData = job.data;
    let { delay }: ProcessCampaignData = job.data;
    const header = await Campaign.findByPk(id, {
      attributes: ["id", "companyId", "status", "contactListId"]
    });
    if (!header || !runtimeOwnsCompany(header.companyId)) return;
    if (header.status === "PROGRAMADA" && header.contactListId) {
      await refreshBeforeCampaign(header.contactListId);
    }

    const campaign = await getCampaign(id);
    if (!campaign) return;
    const settings = await getSettings(campaign);
    if (campaign) {
      const { contacts } = campaign.contactList;
      const messages = getCampaignValidMessages(campaign);
      const confirmationMessages = campaign.confirmation
        ? getCampaignValidConfirmationMessages(campaign)
        : null;
      if (isArray(contacts)) {
        // Antes do laco: a verificacao roda a cada 20 s e pegaria de novo uma
        // campanha ainda PROGRAMADA enquanto a lista e preparada.
        await campaign.update({ status: "EM_ANDAMENTO" });
        await relinkRemovedContacts(campaign, contacts);
        const step = await windowStep(campaign, contacts.length);
        const startedAt = Date.now();
        let index = 0;

        // Um por vez: milhares de contatos em paralelo esgotavam o pool do
        // banco e o contato que falhava sumia do envio sem aviso.
        for (const contact of contacts) {
          let queued = false;
          try {
            queued = await prepareContact(
              campaign,
              settings.variables,
              contact,
              Math.max(Math.round(delay - (Date.now() - startedAt)), 0),
              messages,
              confirmationMessages
            );
          } catch (err) {
            logger.error(
              {
                campaignId: campaign.id,
                contactId: contact.id,
                message: err?.message
              },
              "Error preparing campaign contact"
            );
          }

          // Quem ja foi enviado (retomada) nao ocupa lugar na distribuicao.
          if (!queued) continue;

          index += 1;
          if (step !== null) {
            delay += step;
          } else if (index % settings.longerIntervalAfter === 0) {
            // intervalo maior após intervalo configurado de mensagens
            delay += parseToMilliseconds(settings.greaterInterval);
          } else {
            delay += parseToMilliseconds(
              randomValue(0, settings.messageInterval)
            );
          }
        }
        logger.info(
          { campaignId: campaign.id, queued: index },
          "Campaign contacts queued"
        );
      }
    }
  } catch (err) {
    logger.error({ message: err?.message }, "Error processing campaign");
  }
}

async function sendCampaignMessage(
  whatsappId: number,
  wbot: Session,
  jid: string,
  content: AnyMessageContent
) {
  try {
    const message = await wbot.sendMessage(jid, content);
    wbot.cacheMessage(message);
    OutOfTicketMessage.create({
      id: message.key.id,
      dataJson: JSON.stringify(message),
      whatsappId
    });
    return message;
  } catch (err) {
    logger.error({ message: err?.message }, "Error sending campaign message");
    return null;
  }
}

// Cloud API oficial: so template aprovado. O despacho em si (estados, teto,
// descadastro, saude do numero) vive em OfficialCampaignDispatch; aqui so ha a
// cola com a fila e a emissao do evento de tela.
async function dispatchOfficialShipping(
  job,
  campaign: Campaign,
  campaignShippingId: number
) {
  const shipping = await CampaignShipping.findByPk(campaignShippingId, {
    include: [{ model: ContactListItem, as: "contact" }]
  });

  if (!shipping) {
    logger.error({ campaignShippingId }, "Campaign shipping not found");
    return;
  }

  const result = await dispatchOfficialCampaignMessage(
    campaign,
    shipping,
    shipping.contact || null,
    campaign.whatsapp,
    {
      requeue: async delayMs => {
        await campaignQueue.add("DispatchCampaign", job.data, {
          delay: delayMs
        });
      },
      halt: async reason => {
        logger.error(
          { campaignId: campaign.id, reason },
          "Official campaign halted"
        );
        await CancelService(campaign.id, campaign.companyId);
        await campaign.update({ haltReason: reason });
      }
    }
  );

  logger.info(
    { campaignId: campaign.id, campaignShippingId, result },
    "Official campaign dispatch"
  );

  if (["SENT", "SKIPPED", "FAILED", "UNCERTAIN"].includes(result)) {
    await verifyAndFinalizeCampaign(campaign);
  }
}

async function handleDispatchCampaign(job) {
  try {
    const { data } = job;
    const { campaignShippingId, campaignId }: DispatchCampaignData = data;
    const campaign = await Campaign.findByPk(campaignId, {
      include: ["contactList", { model: Whatsapp, as: "whatsapp" }]
    });

    if (!campaign || !runtimeOwnsCompany(campaign.companyId)) {
      logger.error({ data }, "Campaign not found");
      return;
    }

    if (campaign.whatsapp?.apiMode === "official") {
      // Cancelar remove os jobs conhecidos, mas um envio reagendado pelo teto
      // de 24 h tem outro job; sem esta checagem ele sairia no dia seguinte.
      if (campaign.status !== "EM_ANDAMENTO") return;
      await dispatchOfficialShipping(job, campaign, campaignShippingId);
      return;
    }

    const wbot = await GetWhatsappWbot(campaign.whatsapp);

    logger.info(
      `Disparo de campanha solicitado: Campanha=${campaignId};Registro=${campaignShippingId}`
    );

    const campaignShipping = await CampaignShipping.findByPk(
      campaignShippingId,
      {
        include: [{ model: ContactListItem, as: "contact" }]
      }
    );

    const shippingNumber = String(campaignShipping.number);
    const chatId = shippingNumber.endsWith("@lid")
      ? shippingNumber
      : getJidOf(shippingNumber.replace(/\D/g, ""));

    if (campaign.confirmation && campaignShipping.confirmation === null) {
      await sendCampaignMessage(campaign.whatsappId, wbot, chatId, {
        text: campaignShipping.confirmationMessage
      });
      await campaignShipping.update({ confirmationRequestedAt: moment() });
    } else {
      await sendCampaignMessage(campaign.whatsappId, wbot, chatId, {
        text: campaignShipping.message
      });
      if (campaign.mediaPath) {
        const filePath = path.resolve("public", campaign.mediaPath);
        const content = await getMessageFileOptions(
          campaign.mediaName,
          filePath
        );
        if (Object.keys(content).length) {
          await sendCampaignMessage(campaign.whatsappId, wbot, chatId, content);
        }
      }
      await campaignShipping.update({ deliveredAt: moment() });
    }

    await verifyAndFinalizeCampaign(campaign);

    const io = getIO();
    io.to(`company-${campaign.companyId}-mainchannel`).emit(
      `company-${campaign.companyId}-campaign`,
      {
        action: "update",
        record: campaign
      }
    );

    logger.info(
      `Campanha enviada para: Campanha=${campaignId};Contato=${campaignShipping.contact.name}`
    );
  } catch (err: unknown) {
    logger.error((err as Error).message);
  }
}

export async function startCampaignQueues() {
  campaignQueue.process("VerifyCampaignsDatabase", handleVerifyCampaigns);
  campaignQueue.process("ProcessCampaign", handleProcessCampaign);
  campaignQueue.process("DispatchCampaign", handleDispatchCampaign);
  campaignQueue.process("DispatchConfirmedCampaign", handleDispatchCampaign);

  campaignQueue.add(
    "VerifyCampaignsDatabase",
    {},
    {
      repeat: { cron: "*/20 * * * * *" },
      removeOnComplete: true
    }
  );
}
