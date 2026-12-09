import { DataTypes, QueryInterface } from "sequelize";

// Chaves da API externa v1. O token em texto puro nunca e gravado: so o
// prefixo (para identificacao visual) e o hash HMAC-SHA256.
module.exports = {
  up: async (q: QueryInterface) => {
    await q.sequelize.transaction(async transaction => {
      await q.createTable(
        "ApiKeys",
        {
          id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false
          },
          companyId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: "Companies", key: "id" },
            onUpdate: "CASCADE",
            onDelete: "CASCADE"
          },
          userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: "Users", key: "id" },
            onUpdate: "CASCADE",
            onDelete: "CASCADE"
          },
          name: { type: DataTypes.STRING, allowNull: false },
          role: {
            type: DataTypes.STRING(16),
            allowNull: false,
            defaultValue: "user"
          },
          tokenPrefix: { type: DataTypes.STRING, allowNull: false },
          tokenHash: { type: DataTypes.STRING, allowNull: false },
          scopes: { type: DataTypes.JSONB, allowNull: true },
          allowedWhatsappIds: { type: DataTypes.JSONB, allowNull: true },
          expiresAt: { type: DataTypes.DATE, allowNull: true },
          revokedAt: { type: DataTypes.DATE, allowNull: true },
          lastUsedAt: { type: DataTypes.DATE, allowNull: true },
          createdAt: { type: DataTypes.DATE, allowNull: false },
          updatedAt: { type: DataTypes.DATE, allowNull: false }
        },
        { transaction }
      );

      await q.sequelize.query(
        `ALTER TABLE "ApiKeys" ADD CONSTRAINT "ApiKeys_role_check" CHECK ("role" IN ('user', 'admin', 'superadmin'))`,
        { transaction }
      );

      await q.addIndex("ApiKeys", ["tokenHash"], {
        name: "api_keys_token_hash_unique",
        unique: true,
        transaction
      });
      await q.addIndex("ApiKeys", ["companyId"], {
        name: "api_keys_company_id",
        transaction
      });
      await q.addIndex("ApiKeys", ["userId"], {
        name: "api_keys_user_id",
        transaction
      });
      await q.addIndex("ApiKeys", ["companyId", "revokedAt"], {
        name: "api_keys_company_id_revoked_at",
        transaction
      });
    });
  },

  down: async (q: QueryInterface) => {
    await q.dropTable("ApiKeys");
  }
};
