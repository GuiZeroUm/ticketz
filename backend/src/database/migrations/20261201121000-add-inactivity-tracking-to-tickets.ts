import { QueryInterface, DataTypes } from "sequelize";

const INDEX_NAME = "tickets_inactivity_open_individual_idx";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("Tickets", "lastInboundAt", {
      type: DataTypes.DATE,
      allowNull: true
    });
    await queryInterface.addColumn("Tickets", "lastOutboundAt", {
      type: DataTypes.DATE,
      allowNull: true
    });
    await queryInterface.addColumn("Tickets", "inactivityWarningSentAt", {
      type: DataTypes.DATE,
      allowNull: true
    });
    // The inactivity job only ever looks at open individual tickets of one
    // company ordered by the last outbound message.
    await queryInterface.addIndex("Tickets", ["companyId", "lastOutboundAt"], {
      name: INDEX_NAME,
      where: { status: "open", isGroup: false }
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeIndex("Tickets", INDEX_NAME);
    await queryInterface.removeColumn("Tickets", "inactivityWarningSentAt");
    await queryInterface.removeColumn("Tickets", "lastOutboundAt");
    await queryInterface.removeColumn("Tickets", "lastInboundAt");
  }
};
