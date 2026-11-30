"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableName = "Users";

    const columns = await queryInterface.describeTable(tableName);

    // Prevent duplicate column
    if (!columns.themePreference) {
      await queryInterface.addColumn(tableName, "themePreference", {
        type: Sequelize.ENUM("light", "dark"),
        allowNull: false,
        defaultValue: "light",
      });
    }
  },

  async down(queryInterface) {
    const tableName = "Users";

    const columns = await queryInterface.describeTable(tableName);

    if (columns.themePreference) {
      await queryInterface.removeColumn(
        tableName,
        "themePreference"
      );
    }
  },
};