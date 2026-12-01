"use strict";

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS classes_one_active_class_per_teacher
      ON "Classes" ("teacherId")
      WHERE status = 'active' AND "teacherId" IS NOT NULL
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `DROP INDEX IF EXISTS classes_one_active_class_per_teacher`
    );
  },
};