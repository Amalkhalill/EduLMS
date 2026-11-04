"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("PlatformBrandings", {
      key: {
        type: Sequelize.STRING(20),
        primaryKey: true,
        allowNull: false,
      },

      platformName: {
        type: Sequelize.STRING(100),
        allowNull: false,
        defaultValue: "EduLMS",
      },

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
        type: Sequelize.STRING(5),
        allowNull: false,
        defaultValue: "light",
      },

      faviconUrl: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    const now = new Date();

    await queryInterface.bulkInsert("PlatformBrandings", [
      {
        key: "default",
        platformName: "EduLMS",
        logoUrl: null,
        primaryColor: "#2563EB",
        secondaryColor: "#0F172A",
        themeMode: "light",
        faviconUrl: null,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface) {
    // Only removes the new platform branding table.
    // Existing Schools and their branding data remain untouched.
    await queryInterface.dropTable("PlatformBrandings");
  },
};