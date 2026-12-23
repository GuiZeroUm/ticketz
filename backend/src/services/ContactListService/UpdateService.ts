import AppError from "../../errors/AppError";
import ContactList, { ContactListFilters } from "../../models/ContactList";
import { normalizeFilters } from "./audience";
import RefreshContactList, { isListInUse } from "./RefreshContactList";

interface Data {
  id: number | string;
  name: string;
  companyId: number;
  filters?: ContactListFilters | null;
  autoUpdate?: boolean;
}

const UpdateService = async (data: Data): Promise<ContactList> => {
  const { id, name, companyId, filters, autoUpdate } = data;

  const record = await ContactList.findOne({ where: { id, companyId } });

  if (!record) {
    throw new AppError("ERR_NO_CONTACTLIST_FOUND", 404);
  }

  // Nulo de proposito: a lista fica com quem ja esta nela e para de mudar.
  if (filters === null) {
    await record.update({ name, filters: null, autoUpdate: false });
    return record;
  }

  // Sem filtros no pedido, e so a troca de nome da lista importada.
  if (!filters) {
    await record.update({ name });
    return record;
  }

  if (await isListInUse(record.id)) {
    throw new AppError("ERR_CONTACTLIST_IN_USE", 409);
  }

  const previous = { filters: record.filters, autoUpdate: record.autoUpdate };
  await record.update({
    name,
    filters: normalizeFilters(filters),
    autoUpdate: Boolean(autoUpdate)
  });

  try {
    await RefreshContactList(record.id);
  } catch (error) {
    await record.update(previous);
    throw error;
  }
  await record.reload();

  return record;
};

export default UpdateService;
