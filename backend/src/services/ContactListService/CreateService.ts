import * as Yup from "yup";
import AppError from "../../errors/AppError";
import ContactList, { ContactListFilters } from "../../models/ContactList";
import { normalizeFilters } from "./audience";
import RefreshContactList from "./RefreshContactList";

interface Data {
  name: string;
  companyId: number;
  filters?: ContactListFilters | null;
  autoUpdate?: boolean;
}

const CreateService = async (data: Data): Promise<ContactList> => {
  const { name } = data;

  const ticketnoteSchema = Yup.object().shape({
    name: Yup.string()
      .min(3, "ERR_CONTACTLIST_INVALID_NAME")
      .required("ERR_CONTACTLIST_REQUIRED")
  });

  try {
    await ticketnoteSchema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const filters = data.filters ? normalizeFilters(data.filters) : null;
  const record = await ContactList.create({
    name,
    companyId: data.companyId,
    filters,
    autoUpdate: Boolean(filters && data.autoUpdate)
  });

  if (filters) {
    try {
      await RefreshContactList(record.id);
    } catch (error) {
      // Lista vazia com filtros que nao rodaram pareceria "ninguem atende".
      await record.destroy();
      throw error;
    }
    await record.reload();
  }

  return record;
};

export default CreateService;
