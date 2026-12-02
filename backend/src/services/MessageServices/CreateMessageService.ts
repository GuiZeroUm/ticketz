import { checkCompanyCompliant } from "../../helpers/CheckCompanyCompliant";
import { getIO } from "../../libs/socket";
import Contact from "../../models/Contact";
import Message from "../../models/Message";
import OldMessage from "../../models/OldMessage";
import Ticket from "../../models/Ticket";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import GroupQueue from "../../models/GroupQueue";
import { incrementGroupUnread } from "../WhatsappGroupServices/GroupUnreadService";
import { emitContact } from "../ContactServices/CreateOrUpdateContactService";
import { unassignedTicketRoom } from "../../helpers/TicketSocketRooms";
import NotifyNewMessageService from "../PushNotificationServices/NotifyNewMessageService";
import { usesOwnerTicketAccess } from "../TicketServices/TicketAccessPolicy";
import { serializeClaimOnlyTicket } from "../TicketServices/ClaimOnlyTicket";
import { recordTicketMessageActivity } from "../TicketServices/TicketInactivityTracking";

interface MessageData {
  id: string;
  ticketId: number;
  body: string;
  contactId?: number;
  remoteJid?: string;
  participant?: string;
  dataJson?: string;
  fromMe?: boolean;
  read?: boolean;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  ack?: number;
  queueId?: number;
  channel?: string;
  userId?: number;
  quotedMsgId?: string;
}
interface Request {
  messageData: MessageData;
  companyId: number;
  skipWebsocket?: boolean;
}

export const websocketCreateMessage = async (message: Message) => {
  const io = getIO();
  const payload = {
    action: "create",
    message,
    ticket: message.ticket,
    contact: message.ticket.contact
  };
  if (
    message.ticket.isGroup &&
    message.ticket.contact?.groupMode !== "ticket"
  ) {
    const queues = await GroupQueue.findAll({
      where: { groupContactId: message.ticket.contactId },
      attributes: ["queueId"]
    });
    let recipients = io
      .to(message.ticketId.toString())
      .to(`company-${message.companyId}-admin`);
    queues.forEach(item => {
      recipients = recipients.to(`queue-${item.queueId}-notification`);
    });
    recipients.emit(`company-${message.companyId}-appMessage`, payload);
  } else {
    if (await usesOwnerTicketAccess(message.companyId)) {
      let fullRecipients = io
        .to(message.ticketId.toString())
        .to(`company-${message.companyId}-admin`);
      if (message.ticket.userId) {
        fullRecipients = fullRecipients.to(`user-${message.ticket.userId}`);
      }
      fullRecipients.emit(`company-${message.companyId}-appMessage`, payload);

      if (message.ticket.status === "pending" && !message.ticket.userId) {
        let claimRecipients = io.to(`queue-${message.ticket.queueId}-pending`);
        if (message.ticket.queueId === null) {
          claimRecipients = claimRecipients.to(
            unassignedTicketRoom(message.companyId, "pending")
          );
        }
        claimRecipients.emit(`company-${message.companyId}-ticket`, {
          action: "update",
          ticket: serializeClaimOnlyTicket(message.ticket)
        });
      }
    } else {
      let recipients = io
        .to(message.ticketId.toString())
        .to(`company-${message.companyId}-${message.ticket.status}`)
        .to(`company-${message.companyId}-notification`)
        .to(`queue-${message.ticket.queueId}-${message.ticket.status}`)
        .to(`queue-${message.ticket.queueId}-notification`);

      if (message.ticket.queueId === null) {
        recipients = recipients
          .to(unassignedTicketRoom(message.companyId, message.ticket.status))
          .to(unassignedTicketRoom(message.companyId, "notification"));
      }

      recipients.emit(`company-${message.companyId}-appMessage`, payload);
    }
  }

  // O push vai depois do emit: quem está com o app aberto já foi notificado
  // pelo websocket, e o push atende justamente quem está com o app fechado.
  // Fire-and-forget: the push is an accessory, its recipient lookups and the
  // push provider round trip must not hold message creation or the webhook.
  NotifyNewMessageService(message).catch(error => {
    logger.warn(
      { ticket: message.ticketId, error: error?.message },
      "web push notification failed"
    );
  });
};

const CreateMessageService = async ({
  messageData,
  companyId,
  skipWebsocket
}: Request): Promise<Message> => {
  const existed = await Message.count({
    where: { id: messageData.id, ticketId: messageData.ticketId }
  });
  await Message.upsert({ ...messageData, companyId });

  const message = await Message.findOne({
    where: {
      id: messageData.id,
      ticketId: messageData.ticketId
    },
    include: [
      "contact",
      {
        model: Ticket,
        as: "ticket",
        include: [
          {
            model: Contact,
            as: "contact",
            include: ["tags", "extraInfo"]
          },
          "queue",
          "tags",
          "user",
          {
            model: Whatsapp,
            as: "whatsapp",
            attributes: ["id", "name", "apiMode"]
          }
        ]
      },
      {
        model: Message,
        as: "quotedMsg",
        include: ["contact"],
        where: {
          companyId
        },
        required: false
      },
      {
        model: OldMessage,
        as: "oldMessages",
        where: {
          ticketId: messageData.ticketId
        },
        required: false
      }
    ]
  });

  if (!message) {
    throw new Error("ERR_CREATING_MESSAGE");
  }

  await message.ticket.contact.update({ presence: "available" });
  await message.ticket.contact.reload();

  if (message.ticket.queueId !== null && message.queueId === null) {
    await message.update({ queueId: message.ticket.queueId });
  }

  if (!existed) {
    await incrementGroupUnread(message.ticket, messageData.userId);
    // Edits and re-deliveries reuse the id and must not move the inactivity
    // reference; only the first persistence of a message counts.
    await recordTicketMessageActivity(message.ticket, message.fromMe === true);
  }

  if (!(await checkCompanyCompliant(companyId))) {
    return message;
  }

  if (!skipWebsocket) {
    await websocketCreateMessage(message);
  }

  await emitContact(message.ticket.contact, "update");
  logger.debug(
    {
      company: companyId,
      ticket: message.ticketId,
      queue: message.ticket.queueId,
      status: message.ticket.status
    },
    "sending appMessage event"
  );
  return message;
};

export default CreateMessageService;
