import { Transaction, Op, col, fn } from "sequelize";
import sequelize from "../../database";
import Contact from "../../models/Contact";
import ContactCustomField from "../../models/ContactCustomField";
import ContactTag from "../../models/ContactTag";
import GroupQueue from "../../models/GroupQueue";
import Message from "../../models/Message";
import ProspeccaoLead from "../../models/ProspeccaoLead";
import Schedule from "../../models/Schedule";
import ScheduleAudienceContact from "../../models/ScheduleAudienceContact";
import ScheduleDelivery from "../../models/ScheduleDelivery";
import Ticket from "../../models/Ticket";
import TicketNote from "../../models/TicketNote";
import VoiceCall from "../../models/VoiceCall";
import WhatsappLidMap from "../../models/WhatsappLidMap";
import UpdateTicketService from "../TicketServices/UpdateTicketService";
import { preserveLockedNameOnMerge } from "./ContactNamePolicy";

type MergeContactsCallback = (
  winner: Contact,
  loser: Contact,
  transaction: Transaction
) => Promise<void>;

type PrepareLoserCallback = (
  winner: Contact,
  loser: Contact,
  transaction: Transaction
) => Promise<void>;

interface MergeContactsOptions {
  companyId: number;
  preferredWinner?: Contact;
  resolveWinner?: (contacts: Contact[]) => Promise<Contact> | Contact;
  prepareLoser?: PrepareLoserCallback;
  mergeRelatedData?: MergeContactsCallback;
}

const closeDuplicatedOpenTicketsPerConnection = async (
  contactId: number,
  companyId: number
): Promise<void> => {
  const openTickets = await Ticket.findAll({
    where: {
      contactId,
      status: {
        [Op.or]: ["open", "pending"]
      }
    }
  });

  if (openTickets.length <= 1) {
    return;
  }

  const ticketIds = openTickets.map(ticket => ticket.id);
  const messageActivityRows = (await Message.findAll({
    attributes: ["ticketId", [fn("MAX", col("createdAt")), "latestActivityAt"]],
    where: {
      ticketId: {
        [Op.in]: ticketIds
      }
    },
    group: ["ticketId"],
    raw: true
  })) as unknown as Array<{
    ticketId: number;
    latestActivityAt: string | null;
  }>;

  const activityByTicketId = new Map<number, number>();

  for (let index = 0; index < messageActivityRows.length; index += 1) {
    const row = messageActivityRows[index];
    const latestMessageTime = row.latestActivityAt
      ? new Date(row.latestActivityAt).getTime()
      : 0;
    activityByTicketId.set(row.ticketId, latestMessageTime);
  }

  const orderedTickets = [...openTickets].sort((a, b) => {
    if (a.whatsappId !== b.whatsappId) {
      return a.whatsappId - b.whatsappId;
    }

    const aActivity = Math.max(
      activityByTicketId.get(a.id) || 0,
      new Date(a.updatedAt).getTime()
    );
    const bActivity = Math.max(
      activityByTicketId.get(b.id) || 0,
      new Date(b.updatedAt).getTime()
    );

    if (aActivity !== bActivity) {
      return bActivity - aActivity;
    }

    return b.id - a.id;
  });

  const keepOpenByConnection = new Set<number>();

  for (let index = 0; index < orderedTickets.length; index += 1) {
    const ticket = orderedTickets[index];

    if (!keepOpenByConnection.has(ticket.whatsappId)) {
      keepOpenByConnection.add(ticket.whatsappId);
      continue;
    }

    await UpdateTicketService({
      ticketData: { status: "closed", justClose: true },
      ticketId: ticket.id,
      companyId
    });
  }
};

const getOldestContact = (contacts: Contact[]): Contact => {
  const sorted = [...contacts].sort((a, b) => {
    const aTime = new Date(a.createdAt).getTime();
    const bTime = new Date(b.createdAt).getTime();

    if (aTime !== bTime) {
      return aTime - bTime;
    }

    return a.id - b.id;
  });

  return sorted[0];
};

const mergeContactTags = async (
  winner: Contact,
  loser: Contact,
  transaction: Transaction
): Promise<void> => {
  const loserTags = await ContactTag.findAll({
    where: { contactId: loser.id },
    transaction
  });

  for (let index = 0; index < loserTags.length; index += 1) {
    const loserTag = loserTags[index];
    const existing = await ContactTag.findOne({
      where: {
        contactId: winner.id,
        tagId: loserTag.tagId
      },
      transaction
    });

    if (!existing) {
      await ContactTag.create(
        {
          contactId: winner.id,
          tagId: loserTag.tagId
        },
        { transaction }
      );
    }
  }

  await ContactTag.destroy({
    where: { contactId: loser.id },
    transaction
  });
};

const moveWhatsappLidMaps = async (
  winner: Contact,
  loser: Contact,
  companyId: number,
  transaction: Transaction
): Promise<void> => {
  const lidMaps = await WhatsappLidMap.findAll({
    where: {
      companyId,
      contactId: loser.id
    },
    transaction
  });

  for (let index = 0; index < lidMaps.length; index += 1) {
    const lidMap = lidMaps[index];
    const existing = await WhatsappLidMap.findOne({
      where: {
        companyId,
        lid: lidMap.lid
      },
      transaction
    });

    if (!existing) {
      await lidMap.update({ contactId: winner.id }, { transaction });
      continue;
    }

    if (existing.contactId !== winner.id) {
      await existing.update({ contactId: winner.id }, { transaction });
    }

    if (existing.id === lidMap.id) {
      continue;
    }

    await lidMap.destroy({ transaction });
  }
};

// Tables that reference a contact and would otherwise lose the link (FK ON
// DELETE SET NULL), be deleted with the loser (FK CASCADE) or be orphaned (no
// FK). Must run after TicketNotes/ContactCustomFields are moved: their audit
// triggers write history rows for the loser, which are then moved as well.
const moveContactReferences = async (
  winner: Contact,
  loser: Contact,
  companyId: number,
  transaction: Transaction
): Promise<void> => {
  const replacements = {
    loserId: loser.id,
    winnerId: winner.id,
    companyId
  };

  await VoiceCall.update(
    { contactId: winner.id },
    {
      where: { contactId: loser.id, companyId },
      silent: true,
      transaction
    }
  );

  await ProspeccaoLead.update(
    { contactId: winner.id },
    {
      where: { contactId: loser.id, companyId },
      silent: true,
      transaction
    }
  );

  // GroupQueues is unique on ("groupContactId", "queueId").
  await sequelize.query(
    `DELETE FROM "GroupQueues" loser
     WHERE loser."groupContactId" = :loserId
       AND loser."companyId" = :companyId
       AND EXISTS (
         SELECT 1 FROM "GroupQueues" winner
         WHERE winner."queueId" = loser."queueId"
           AND winner."groupContactId" = :winnerId
       )`,
    { replacements, transaction }
  );
  await GroupQueue.update(
    { groupContactId: winner.id },
    {
      where: { groupContactId: loser.id, companyId },
      silent: true,
      transaction
    }
  );

  await sequelize.query(
    `UPDATE "ContactFieldHistories" SET "contactId" = :winnerId
     WHERE "contactId" = :loserId AND "companyId" = :companyId`,
    { replacements, transaction }
  );
  await sequelize.query(
    `UPDATE "TicketNoteHistories" SET "contactId" = :winnerId
     WHERE "contactId" = :loserId AND "companyId" = :companyId`,
    { replacements, transaction }
  );

  await sequelize.query(
    `UPDATE "SgaBillingDeliveries" SET "contactId" = :winnerId
     WHERE "contactId" = :loserId AND "companyId" = :companyId`,
    { replacements, transaction }
  );
  // Primary key is ("companyId", "memberId"): no conflict on "contactId".
  await sequelize.query(
    `UPDATE "SgaContactLinks" SET "contactId" = :winnerId
     WHERE "contactId" = :loserId AND "companyId" = :companyId`,
    { replacements, transaction }
  );
};

const mergeContactsInTransaction = async (
  contacts: Contact[],
  {
    companyId,
    preferredWinner,
    prepareLoser,
    resolveWinner,
    mergeRelatedData
  }: MergeContactsOptions,
  transaction: Transaction
): Promise<Contact> => {
  if (contacts.length === 1) {
    return contacts[0];
  }

  const winner = preferredWinner
    ? contacts.find(contact => contact.id === preferredWinner.id) ||
      preferredWinner
    : resolveWinner
      ? await resolveWinner(contacts)
      : getOldestContact(contacts);

  const losers = contacts.filter(contact => contact.id !== winner.id);

  for (let index = 0; index < losers.length; index += 1) {
    const loser = losers[index];

    const preservedName = await preserveLockedNameOnMerge(winner, loser);
    if (preservedName) {
      await winner.update(preservedName, { transaction });
    }

    if (prepareLoser) {
      await prepareLoser(winner, loser, transaction);
    }

    await Message.update(
      { contactId: winner.id },
      {
        where: {
          contactId: loser.id,
          companyId
        },
        silent: true,
        transaction
      }
    );

    // tickets_one_active_individual_whatsapp allows a single open/pending
    // individual WhatsApp ticket per (companyId, contactId, whatsappId). Close
    // the loser's active tickets that would collide with one of the winner's
    // before moving them (same reconciliation as the index migration; no
    // sockets inside the transaction).
    await sequelize.query(
      `WITH conflicting AS (
         SELECT loser.id FROM "Tickets" loser
         WHERE loser."contactId" = :loserId
           AND loser."companyId" = :companyId
           AND loser.channel = 'whatsapp' AND loser."isGroup" = false
           AND loser.status IN ('open', 'pending')
           AND loser."whatsappId" IS NOT NULL
           AND EXISTS (
             SELECT 1 FROM "Tickets" winner
             WHERE winner."contactId" = :winnerId
               AND winner."companyId" = loser."companyId"
               AND winner."whatsappId" = loser."whatsappId"
               AND winner.channel = 'whatsapp' AND winner."isGroup" = false
               AND winner.status IN ('open', 'pending')
           )
       ), finished AS (
         UPDATE "TicketTraking" tracking
         SET "finishedAt" = CURRENT_TIMESTAMP, "updatedAt" = CURRENT_TIMESTAMP
         FROM conflicting
         WHERE tracking."ticketId" = conflicting.id
           AND tracking."finishedAt" IS NULL
         RETURNING tracking.id
       )
       UPDATE "Tickets" ticket
       SET status = 'closed', "updatedAt" = CURRENT_TIMESTAMP
       FROM conflicting
       WHERE ticket.id = conflicting.id`,
      {
        replacements: { loserId: loser.id, winnerId: winner.id, companyId },
        transaction
      }
    );

    await Ticket.update(
      { contactId: winner.id },
      {
        where: {
          contactId: loser.id,
          companyId
        },
        silent: true,
        transaction
      }
    );

    await TicketNote.update(
      { contactId: winner.id },
      {
        where: { contactId: loser.id },
        silent: true,
        transaction
      }
    );

    await Schedule.update(
      { contactId: winner.id },
      {
        where: { contactId: loser.id },
        silent: true,
        transaction
      }
    );
    await sequelize.query(
      `DELETE FROM "ScheduleAudienceContacts" loser
       WHERE loser."contactId" = :loserId
         AND EXISTS (
           SELECT 1 FROM "ScheduleAudienceContacts" winner
           WHERE winner."scheduleId" = loser."scheduleId"
             AND winner."contactId" = :winnerId
         )`,
      { replacements: { loserId: loser.id, winnerId: winner.id }, transaction }
    );
    await ScheduleAudienceContact.update(
      { contactId: winner.id },
      { where: { contactId: loser.id }, transaction }
    );
    await sequelize.query(
      `DELETE FROM "ScheduleDeliveries" loser
       WHERE loser."contactId" = :loserId
         AND EXISTS (
           SELECT 1 FROM "ScheduleDeliveries" winner
           WHERE winner."scheduleId" = loser."scheduleId"
             AND winner."occurrenceKey" = loser."occurrenceKey"
             AND winner."contactId" = :winnerId
         )`,
      { replacements: { loserId: loser.id, winnerId: winner.id }, transaction }
    );
    await ScheduleDelivery.update(
      { contactId: winner.id },
      { where: { contactId: loser.id }, transaction }
    );

    await ContactCustomField.update(
      { contactId: winner.id },
      {
        where: { contactId: loser.id },
        silent: true,
        transaction
      }
    );

    await mergeContactTags(winner, loser, transaction);
    await moveWhatsappLidMaps(winner, loser, companyId, transaction);
    await moveContactReferences(winner, loser, companyId, transaction);

    if (mergeRelatedData) {
      await mergeRelatedData(winner, loser, transaction);
    }

    await loser.destroy({ transaction });
  }

  return winner;
};

const MergeContactsService = async (
  contacts: Contact[],
  options: MergeContactsOptions
): Promise<Contact | null> => {
  const uniqueContacts = contacts.filter(
    (contact, index, currentContacts) =>
      contact &&
      currentContacts.findIndex(
        currentContact => currentContact.id === contact.id
      ) === index
  );

  if (uniqueContacts.length === 0) {
    return null;
  }

  if (uniqueContacts.length === 1) {
    return uniqueContacts[0];
  }

  const winner = options.preferredWinner
    ? uniqueContacts.find(
        contact => contact.id === options.preferredWinner.id
      ) || options.preferredWinner
    : options.resolveWinner
      ? await options.resolveWinner(uniqueContacts)
      : getOldestContact(uniqueContacts);

  const mergedWinner = await sequelize.transaction(transaction =>
    mergeContactsInTransaction(
      uniqueContacts,
      {
        ...options,
        preferredWinner: winner
      },
      transaction
    )
  );

  await closeDuplicatedOpenTicketsPerConnection(
    mergedWinner.id,
    options.companyId
  );

  return mergedWinner;
};

export default MergeContactsService;
