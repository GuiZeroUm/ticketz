import { QueryTypes } from "sequelize";
import CampaignShipping from "../../models/CampaignShipping";

// Usa a instancia do proprio model (e nao `database/index`) para nao arrastar a
// conexao e o registro de todos os models para quem so precisa do despacho.
// Mensagens que a conta enviou (campanha + cobranca) nas ultimas 24 h pela
// mesma conexao. E um limite superior do numero de destinatarios unicos, o que
// e o lado seguro.
const sentInLast24h = async (whatsappId: number): Promise<number> => {
  const sequelize = CampaignShipping.sequelize;
  const [campaign] = await sequelize.query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM "CampaignShipping" s
       JOIN "Campaigns" c ON c.id = s."campaignId"
      WHERE c."whatsappId" = :whatsappId
        AND s."sentAt" > NOW() - INTERVAL '24 hours'
        AND s.status IN ('SENT','DELIVERED','READ','UNCERTAIN')`,
    { replacements: { whatsappId }, type: QueryTypes.SELECT }
  );

  let billing = 0;
  try {
    const [row] = await sequelize.query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM "SgaBillingDeliveries"
        WHERE "whatsappId" = :whatsappId AND mode = 'live'
          AND status IN ('SENT','UNCERTAIN')
          AND "updatedAt" > NOW() - INTERVAL '24 hours'`,
      { replacements: { whatsappId }, type: QueryTypes.SELECT }
    );
    billing = Number(row?.total || 0);
  } catch {
    // Tabela da cobranca so existe na stack ACNORTE.
  }

  return Number(campaign?.total || 0) + billing;
};

export default sentInLast24h;
