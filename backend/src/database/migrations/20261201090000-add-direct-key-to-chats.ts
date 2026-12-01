import { DataTypes, QueryInterface } from "sequelize";

// Conversas 1:1 do chat interno recebem uma chave estavel ("menorId-maiorId").
// O indice unico por empresa impede duas conversas diretas para o mesmo par,
// mesmo com requisicoes concorrentes. Chats em grupo ficam com NULL.
module.exports = {
  up: async (queryInterface: QueryInterface): Promise<void> => {
    await queryInterface.addColumn("Chats", "directKey", {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null
    });
    await queryInterface.addIndex("Chats", ["companyId", "directKey"], {
      name: "chats_company_direct_key_unique",
      unique: true
    });
  },

  down: async (queryInterface: QueryInterface): Promise<void> => {
    await queryInterface.removeIndex(
      "Chats",
      "chats_company_direct_key_unique"
    );
    await queryInterface.removeColumn("Chats", "directKey");
  }
};
