"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableName = "announcements";
    const columns = await queryInterface.describeTable(tableName);

    // Nayi audience value (dobara chalane par bhi safe).
    await queryInterface.sequelize.query(
      `ALTER TYPE "enum_announcements_audience" ADD VALUE IF NOT EXISTS 'SUBJECT'`
    );

    if (!columns.classSubjectId) {
      await queryInterface.addColumn(tableName, "classSubjectId", {
        type: Sequelize.UUID,
        allowNull: true,
      });
    }

    if (!columns.publishedAt) {
      await queryInterface.addColumn(tableName, "publishedAt", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const tableName = "announcements";
    const columns = await queryInterface.describeTable(tableName);

    if (columns.publishedAt) {
      await queryInterface.removeColumn(tableName, "publishedAt");
    }

    if (columns.classSubjectId) {
      await queryInterface.removeColumn(tableName, "classSubjectId");
    }

    // PostgreSQL ENUM se value hatana mumkin nahi, 'SUBJECT' rehne dein.
  },
};