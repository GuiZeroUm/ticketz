import { QueryInterface } from "sequelize";

// Campanhas pela Cloud API oficial: template aprovado por campanha, estado e
// wamid por destinatario e lista de descadastro. Somente aditiva: o banco e
// compartilhado com os outros tenants e a versao anterior segue no ar durante
// o deploy, entao toda coluna nova e nula ou tem default e nada e removido.
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.transaction(async transaction => {
      await queryInterface.sequelize.query(
        `ALTER TABLE "Campaigns"
           ADD COLUMN IF NOT EXISTS "templateName" VARCHAR(512),
           ADD COLUMN IF NOT EXISTS "templateLanguage" VARCHAR(32),
           ADD COLUMN IF NOT EXISTS "templateParams" JSONB,
           ADD COLUMN IF NOT EXISTS "templateHeaderType" VARCHAR(16),
           ADD COLUMN IF NOT EXISTS "haltReason" VARCHAR(64);

         ALTER TABLE "CampaignShipping"
           ADD COLUMN IF NOT EXISTS "messageId" VARCHAR(255),
           ADD COLUMN IF NOT EXISTS "status" VARCHAR(16),
           ADD COLUMN IF NOT EXISTS "failureCode" INTEGER,
           ADD COLUMN IF NOT EXISTS "failureReason" TEXT,
           ADD COLUMN IF NOT EXISTS "sentAt" TIMESTAMPTZ,
           ADD COLUMN IF NOT EXISTS "readAt" TIMESTAMPTZ;

         CREATE UNIQUE INDEX IF NOT EXISTS "CampaignShipping_messageId_key"
           ON "CampaignShipping" ("messageId") WHERE "messageId" IS NOT NULL;
         CREATE INDEX IF NOT EXISTS "CampaignShipping_campaign_status"
           ON "CampaignShipping" ("campaignId", "status");

         CREATE TABLE IF NOT EXISTS "CampaignOptOuts" (
           id SERIAL PRIMARY KEY,
           "companyId" INTEGER NOT NULL REFERENCES "Companies"(id) ON DELETE CASCADE,
           "number" VARCHAR(32) NOT NULL,
           "source" VARCHAR(32) NOT NULL DEFAULT 'inbound',
           "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
           "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
           UNIQUE ("companyId", "number")
         );`,
        { transaction }
      );
    });
  },

  // Intencionalmente sem remocao de colunas: reverter com dados novos em
  // producao perderia o historico de envios. Ver docs/tenants/acnorte-production.md.
  down: async () => undefined
};
