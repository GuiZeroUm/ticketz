import { Request, Response } from "express";
import Company from "../../models/Company";
import User from "../../models/User";

// Identidade da chave: sem hash, token ou segredos.
export const show = async (req: Request, res: Response): Promise<Response> => {
  const key = req.apiKey;
  const [user, company] = await Promise.all([
    User.findByPk(key.userId, {
      attributes: ["id", "name", "email", "profile", "companyId"]
    }),
    Company.findByPk(key.companyId, {
      attributes: ["id", "name", "status", "whatsappMode", "timezone"]
    })
  ]);
  return res.json({
    apiKey: {
      id: key.id,
      name: key.name,
      role: key.role,
      scopes: key.scopes,
      allowedWhatsappIds: key.allowedWhatsappIds
    },
    effectiveRole: key.effectiveRole,
    user: user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          profile: user.profile
        }
      : null,
    company: company
      ? {
          id: company.id,
          name: company.name,
          status: company.status,
          whatsappMode: company.whatsappMode,
          timezone: company.timezone
        }
      : null
  });
};

export default show;
