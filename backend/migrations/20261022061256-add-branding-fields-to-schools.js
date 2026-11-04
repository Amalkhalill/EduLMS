
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableName = "Schools";
    const columns = await queryInterface.describeTable(tableName);

    const brandingColumns = {
      logoUrl: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      primaryColor: {
        type: Sequelize.STRING(7),
        allowNull: false,
        defaultValue: "#2563EB",
      },
      secondaryColor: {
        type: Sequelize.STRING(7),
        allowNull: false,
        defaultValue: "#0F172A",
      },
      themeMode: {
        type: Sequelize.ENUM("light", "dark"),
        allowNull: false,
        defaultValue: "light",
      },
      faviconUrl: {
        type: Sequelize.STRING,
        allowNull: true,
      },
    };

    for (const [columnName, definition] of Object.entries(brandingColumns)) {
      if (!columns[columnName]) {
        await queryInterface.addColumn(tableName, columnName, definition);
      }
    }
  },

  async down(queryInterface) {
    const tableName = "Schools";
    const columns = await queryInterface.describeTable(tableName);

    const brandingColumns = [
      "faviconUrl",
      "themeMode",
      "secondaryColor",
      "primaryColor",
      "logoUrl",
    ];

    for (const columnName of brandingColumns) {
      if (columns[columnName]) {
        await queryInterface.removeColumn(tableName, columnName);
      }
    }
  },
};
