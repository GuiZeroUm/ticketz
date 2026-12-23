import { Op } from "sequelize";
import sequelize from "../../database";
import { runtimeCompanyWhere } from "../../helpers/tenantRuntime";
import { getIO } from "../../libs/socket";
import Campaign from "../../models/Campaign";
import ContactList from "../../models/ContactList";
import ContactListItem from "../../models/ContactListItem";
import { logger } from "../../utils/logger";
import { phoneKey } from "../SgaServices/normalize";
import { findAudience, withoutExcluded } from "./audience";

const REFRESH_EVERY_MS = 10 * 60 * 1000;
const CHUNK = 500;

export type RefreshResult =
  | { status: "IN_USE" | "STATIC" }
  | { status: "OK"; total: number; added: number; removed: number };

const chunks = <T>(list: T[]): T[][] =>
  Array.from({ length: Math.ceil(list.length / CHUNK) }, (_, i) =>
    list.slice(i * CHUNK, (i + 1) * CHUNK)
  );

export const isListInUse = async (contactListId: number): Promise<boolean> =>
  (await Campaign.count({
    where: { contactListId, status: "EM_ANDAMENTO" }
  })) > 0;

// Deixa a lista igual ao que os filtros encontram agora. Compara em vez de
// recriar: o id do item liga o contato ao envio, e trocar de id faria uma
// campanha retomada mandar de novo para quem ja recebeu.
const RefreshContactList = async (id: number): Promise<RefreshResult> => {
  const result = await sequelize.transaction<RefreshResult>(
    async transaction => {
      const list = await ContactList.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!list?.filters) return { status: "STATIC" };
      // Campanha em andamento conta os destinatarios pela lista.
      if (await isListInUse(id)) return { status: "IN_USE" };

      const target = withoutExcluded(
        await findAudience(list.companyId, list.filters, transaction),
        list.filters
      );
      const items = await ContactListItem.findAll({
        where: { contactListId: id },
        transaction
      });
      const byContact = new Map(
        items.filter(i => i.contactId).map(i => [i.contactId, i])
      );
      // Importado ou digitado antes: passa a acompanhar o contato de mesmo
      // numero em vez de duplicar.
      const byPhone = new Map(
        items
          .filter(i => !i.contactId)
          .map(i => [phoneKey(i.number) || i.number, i])
      );

      const wanted = new Set<number>();
      const upserts: Record<string, unknown>[] = [];
      const creates: Record<string, unknown>[] = [];

      target.forEach(contact => {
        const values = {
          name: contact.name || contact.number,
          number: contact.number,
          email: contact.email,
          contactId: contact.id
        };
        const item =
          byContact.get(contact.id) ||
          byPhone.get(phoneKey(contact.number) || contact.number);

        if (!item) {
          creates.push({
            ...values,
            contactListId: id,
            companyId: list.companyId,
            isWhatsappValid: true
          });
          return;
        }

        wanted.add(item.id);
        if (
          item.contactId !== values.contactId ||
          item.name !== values.name ||
          item.number !== values.number ||
          (item.email || "") !== values.email
        ) {
          upserts.push({ ...item.get({ plain: true }), ...values });
        }
      });

      const removed = items
        .filter(item => item.contactId && !wanted.has(item.id))
        .map(item => item.id);

      // eslint-disable-next-line no-restricted-syntax
      for (const part of chunks(removed)) {
        await ContactListItem.destroy({
          where: { id: { [Op.in]: part } },
          transaction
        });
      }
      // eslint-disable-next-line no-restricted-syntax
      for (const part of chunks(upserts)) {
        await ContactListItem.bulkCreate(part, {
          updateOnDuplicate: ["name", "number", "email", "contactId"],
          transaction
        });
      }
      // eslint-disable-next-line no-restricted-syntax
      for (const part of chunks(creates)) {
        await ContactListItem.bulkCreate(part, { transaction });
      }

      await list.update({ refreshedAt: new Date() }, { transaction });

      return {
        status: "OK",
        total: items.length - removed.length + creates.length,
        added: creates.length,
        removed: removed.length
      };
    }
  );

  if (result.status === "OK" && (result.added || result.removed)) {
    const list = await ContactList.findByPk(id);
    if (list) {
      const room = getIO().to(`company-${list.companyId}-mainchannel`);
      room.emit(`company-${list.companyId}-ContactList`, {
        action: "update",
        record: { ...list.get({ plain: true }), contactsCount: result.total }
      });
      room.emit(`company-${list.companyId}-ContactListItem-${id}`, {
        action: "reload",
        records: []
      });
    }
  }

  return result;
};

// Antes de uma campanha comecar. Se falhar, a campanha usa a ultima versao da
// lista em vez de nao sair.
export const refreshBeforeCampaign = async (id: number): Promise<void> => {
  try {
    const list = await ContactList.findByPk(id, { attributes: ["autoUpdate"] });
    if (!list?.autoUpdate) return;
    const result = await RefreshContactList(id);
    logger.info(
      { contactListId: id, ...result },
      "Contact list refreshed before campaign"
    );
  } catch (error) {
    logger.error(
      { contactListId: id, message: (error as Error)?.message },
      "Could not refresh contact list before campaign"
    );
  }
};

let running = false;

export const refreshDueContactLists = async (): Promise<void> => {
  if (running) return;
  running = true;
  try {
    const due = await ContactList.findAll({
      where: {
        autoUpdate: true,
        ...runtimeCompanyWhere(),
        [Op.or]: [
          { refreshedAt: null },
          { refreshedAt: { [Op.lt]: new Date(Date.now() - REFRESH_EVERY_MS) } }
        ]
      },
      attributes: ["id"]
    });

    // eslint-disable-next-line no-restricted-syntax
    for (const { id } of due) {
      try {
        await RefreshContactList(id);
      } catch (error) {
        // Hinova fora do ar, por exemplo: a lista fica como estava.
        logger.warn(
          { contactListId: id, message: (error as Error)?.message },
          "Could not refresh contact list"
        );
      }
    }
  } finally {
    running = false;
  }
};

export default RefreshContactList;
