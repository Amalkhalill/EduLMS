"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const assessments = await queryInterface.describeTable("Assessments");

    if (!assessments.dashboardLockEnabled) {
      await queryInterface.addColumn("Assessments", "dashboardLockEnabled", {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      });
    }

    const submissions = await queryInterface.describeTable("AssessmentSubmissions");

    // Snapshot: was the dashboard locked when THIS attempt started?
    if (!submissions.dashboardLocked) {
      await queryInterface.addColumn("AssessmentSubmissions", "dashboardLocked", {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      });
    }

    // The database itself allows only ONE active locked attempt per student.
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "assessment_submissions_one_locked_active_per_student"
      ON "AssessmentSubmissions" ("studentId")
      WHERE "status" = 'in_progress' AND "dashboardLocked" = true;
    `);

    await queryInterface.sequelize.query(`
      CREATE INDEX IF NOT EXISTS "assessment_submissions_student_status"
      ON "AssessmentSubmissions" ("studentId", "status");
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`DROP INDEX IF EXISTS "assessment_submissions_one_locked_active_per_student";`);
    await queryInterface.sequelize.query(`DROP INDEX IF EXISTS "assessment_submissions_student_status";`);

    const submissions = await queryInterface.describeTable("AssessmentSubmissions");
    if (submissions.dashboardLocked) {
      await queryInterface.removeColumn("AssessmentSubmissions", "dashboardLocked");
    }

    const assessments = await queryInterface.describeTable("Assessments");
    if (assessments.dashboardLockEnabled) {
      await queryInterface.removeColumn("Assessments", "dashboardLockEnabled");
    }
  },
};