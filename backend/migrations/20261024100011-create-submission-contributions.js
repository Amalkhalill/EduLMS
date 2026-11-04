"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("SubmissionContributions", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },

      submissionId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "AssessmentSubmissions", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      studentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      contributionPercent: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },

      declaredBy: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
    });

    await queryInterface.addIndex(
      "SubmissionContributions",
      ["submissionId", "studentId"],
      {
        unique: true,
        name: "submission_contributions_submission_student_unique",
      }
    );
    await queryInterface.addIndex("SubmissionContributions", ["submissionId"], {
      name: "submission_contributions_submission_id",
    });
    await queryInterface.addIndex("SubmissionContributions", ["studentId"], {
      name: "submission_contributions_student_id",
    });

    await queryInterface.sequelize.query(`
      ALTER TABLE "SubmissionContributions"
      ADD CONSTRAINT "submission_contributions_percent_range"
      CHECK (
        "contributionPercent" IS NULL
        OR ("contributionPercent" >= 0 AND "contributionPercent" <= 100)
      );
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("SubmissionContributions");
  },
};