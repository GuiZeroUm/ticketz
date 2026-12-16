import AppError from "../../errors/AppError";
import ContactList from "../../models/ContactList";

// A lista da campanha precisa ser da mesma empresa da campanha.
const assertCampaignContactList = async (data: {
  contactListId?: number;
  companyId?: number;
}): Promise<void> => {
  if (!data.contactListId) return;

  const contactList = await ContactList.findOne({
    where: { id: data.contactListId, companyId: data.companyId },
    attributes: ["id"]
  });

  if (!contactList) {
    throw new AppError("ERR_NO_CONTACTLIST_FOUND", 404);
  }
};

export default assertCampaignContactList;
