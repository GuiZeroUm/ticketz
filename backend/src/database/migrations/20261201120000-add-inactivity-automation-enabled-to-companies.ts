import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Companies", "inactivityAutomationEnabled", {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    });
    // The main company gets the feature available right away; every other
    // tenant waits for a super admin to switch it on.
    await queryInterface.sequelize.query(
      'UPDATE "Companies" SET "inactivityAutomationEnabled" = true WHERE id = 1'
    );
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn(
      "Companies",
      "inactivityAutomationEnabled"
    );
  }
};
