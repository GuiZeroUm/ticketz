import { QueryInterface } from "sequelize";

// Lista montada por filtros (etiqueta, placa, boletos...) que se atualiza
// sozinha. O item passa a saber de qual contato veio, para a atualizacao
// comparar em vez de recriar a lista. Somente aditiva: o banco e compartilhado.
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.transaction(async transaction => {
      await queryInterface.sequelize.query(
        `ALTER TABLE "ContactLists"
           ADD COLUMN IF NOT EXISTS "filters" JSONB,
           ADD COLUMN IF NOT EXISTS "autoUpdate" BOOLEAN NOT NULL DEFAULT FALSE,
           ADD COLUMN IF NOT EXISTS "refreshedAt" TIMESTAMPTZ;

         ALTER TABLE "ContactListItems"
           ADD COLUMN IF NOT EXISTS "contactId" INTEGER
             REFERENCES "Contacts"(id) ON UPDATE CASCADE ON DELETE CASCADE;

         CREATE UNIQUE INDEX IF NOT EXISTS "ContactListItems_list_contact"
           ON "ContactListItems" ("contactListId", "contactId")
           WHERE "contactId" IS NOT NULL;
         CREATE INDEX IF NOT EXISTS "ContactListItems_contactId"
           ON "ContactListItems" ("contactId") WHERE "contactId" IS NOT NULL;`,
        { transaction }
      );
    });
  },

  down: async () => undefined
};
