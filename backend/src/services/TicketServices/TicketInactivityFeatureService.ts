import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import { getIO } from "../../libs/socket";
import Company from "../../models/Company";

const PAGE_SIZE = 20;

export type CompanyInactivityFlag = {
  id: number;
  name: string;
  whatsappMode: "normal" | "meta";
  inactivityAutomationEnabled: boolean;
};

export const isInactivityAutomationAvailable = async (
  companyId: number
): Promise<boolean> => {
  if (!companyId) return false;
  const company = await Company.findByPk(companyId, {
    attributes: ["id", "inactivityAutomationEnabled"]
  });
  return company?.inactivityAutomationEnabled === true;
};

export const setInactivityAutomationAvailable = async (
  companyId: number,
  enabled: boolean
): Promise<{
  id: number;
  name: string;
  inactivityAutomationEnabled: boolean;
}> => {
  const company = await Company.findByPk(companyId);
  if (!company) {
    throw new AppError("ERR_COMPANY_NOT_FOUND", 404);
  }

  // Turning the flag off is enough to stop the job: it only reads companies
  // with the flag on. The tenant settings are kept for when it comes back.
  await company.update({ inactivityAutomationEnabled: enabled });

  getIO()
    .to(`company-${company.id}-mainchannel`)
    .emit(`company-${company.id}-inactivity-automation-availability`, {
      enabled
    });

  return {
    id: company.id,
    name: company.name,
    inactivityAutomationEnabled: company.inactivityAutomationEnabled === true
  };
};

export const listCompaniesWithInactivityFlag = async ({
  searchParam = "",
  pageNumber = 1
}: {
  searchParam?: string;
  pageNumber?: number;
}): Promise<{ companies: CompanyInactivityFlag[]; hasMore: boolean }> => {
  const page =
    Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
  const offset = (page - 1) * PAGE_SIZE;
  const search =
    typeof searchParam === "string" ? searchParam.trim().slice(0, 100) : "";

  const { rows, count } = await Company.findAndCountAll({
    attributes: ["id", "name", "whatsappMode", "inactivityAutomationEnabled"],
    where: search
      ? { name: { [Op.iLike]: `%${search.replace(/[\\%_]/g, "\\$&")}%` } }
      : {},
    order: [
      ["name", "ASC"],
      ["id", "ASC"]
    ],
    limit: PAGE_SIZE,
    offset
  });

  return {
    companies: rows.map(row => {
      const { id, name, whatsappMode, inactivityAutomationEnabled } = row.get({
        plain: true
      }) as CompanyInactivityFlag;
      return {
        id,
        name,
        whatsappMode,
        inactivityAutomationEnabled: inactivityAutomationEnabled === true
      };
    }),
    hasMore: offset + rows.length < count
  };
};
