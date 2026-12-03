import { DataTypes, QueryInterface } from "sequelize";

// Auditoria do /mcp passa a identificar conexoes por chave de API: grava o id
// da chave, o tipo de autenticacao e o papel efetivo. Nunca o token ou hash.
module.exports = {
  up: async (q: QueryInterface) => {
    await q.sequelize.transaction(async transaction => {
      await q.addColumn(
        "McpAudits",
        "apiKeyId",
        { type: DataTypes.INTEGER, allowNull: true },
        { transaction }
      );
      await q.addColumn(
        "McpAudits",
        "authKind",
        { type: DataTypes.STRING(16), allowNull: true },
        { transaction }
      );
      await q.addColumn(
        "McpAudits",
        "effectiveRole",
        { type: DataTypes.STRING(16), allowNull: true },
        { transaction }
      );
      await q.addIndex("McpAudits", ["apiKeyId", "createdAt"], {
        name: "mcp_audits_api_key_created_idx",
        transaction
      });
    });
  },

  down: async (q: QueryInterface) => {
    await q.sequelize.transaction(async transaction => {
      await q.removeIndex("McpAudits", "mcp_audits_api_key_created_idx", {
        transaction
      });
      await q.removeColumn("McpAudits", "effectiveRole", { transaction });
      await q.removeColumn("McpAudits", "authKind", { transaction });
      await q.removeColumn("McpAudits", "apiKeyId", { transaction });
    });
  }
};
