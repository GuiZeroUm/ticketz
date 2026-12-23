import ContactList from "../../models/ContactList";
import ContactListItem from "../../models/ContactListItem";
import AppError from "../../errors/AppError";

const DeleteService = async (id: string, companyId: number): Promise<void> => {
  const record = await ContactListItem.findOne({
    where: { id, companyId }
  });

  if (!record) {
    throw new AppError("ERR_NO_CONTACTLISTITEM_FOUND", 404);
  }

  // Lista por filtros: sem registrar a retirada, o contato voltaria na
  // proxima atualizacao.
  if (record.contactId) {
    const { contactId } = record;
    const list = await ContactList.findOne({
      where: { id: record.contactListId, companyId }
    });
    if (list?.filters) {
      const { contactIds, excludedContactIds } = list.filters;
      await list.update({
        filters: {
          ...list.filters,
          contactIds:
            contactIds && contactIds.filter(item => item !== contactId),
          excludedContactIds: [...new Set([...excludedContactIds, contactId])]
        }
      });
    }
  }

  await record.destroy();
};

export default DeleteService;
