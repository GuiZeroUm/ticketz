import { QueryInterface } from "sequelize";

// Campanha escrita na propria tela: o texto e a midia viram um template que a
// Meta precisa aprovar antes do agendamento valer. Somente aditiva, pelo mesmo
// motivo de 20261216090000: o banco e compartilhado e a versao anterior segue
// no ar durante o deploy.
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.transaction(async transaction => {
      await queryInterface.sequelize.query(
        `ALTER TABLE "Campaigns"
           ADD COLUMN IF NOT EXISTS "composed" BOOLEAN NOT NULL DEFAULT FALSE,
           ADD COLUMN IF NOT EXISTS "optOutButton" BOOLEAN NOT NULL DEFAULT TRUE,
           ADD COLUMN IF NOT EXISTS "sendWindowMinutes" INTEGER,
           ADD COLUMN IF NOT EXISTS "approvalStatus" VARCHAR(16),
           ADD COLUMN IF NOT EXISTS "approvalTemplateId" VARCHAR(64),
           ADD COLUMN IF NOT EXISTS "approvalReason" TEXT,
           ADD COLUMN IF NOT EXISTS "approvalRequestedBy" INTEGER,
           ADD COLUMN IF NOT EXISTS "approvalRequestedAt" TIMESTAMPTZ,
           ADD COLUMN IF NOT EXISTS "approvalResolvedAt" TIMESTAMPTZ;

         CREATE INDEX IF NOT EXISTS "Campaigns_pending_approval"
           ON "Campaigns" ("companyId") WHERE status = 'EM_APROVACAO';`,
        { transaction }
      );
    });
  },

  // Sem remocao de colunas: perderia o historico de aprovacao em producao.
  down: async () => undefined
};
