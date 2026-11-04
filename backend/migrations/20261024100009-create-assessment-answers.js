"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("AssessmentAnswers", {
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

      // RESTRICT: a question that has student answers cannot be deleted
      questionId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "AssessmentQuestions", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      selectedOptionIds: {
        type: Sequelize.JSONB,
        allowNull: true,
      },

      answerText: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      marksAwarded: {
        type: Sequelize.DECIMAL(6, 2),
        allowNull: true,
      },

      isCorrect: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      },

      gradingSource: {
        type: Sequelize.ENUM("auto", "manual"),
        allowNull: true,
      },

      feedback: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      gradedBy: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      gradedAt: {
        type: Sequelize.DATE,
        allowNull: true,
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
      "AssessmentAnswers",
      ["submissionId", "questionId"],
      {
        unique: true,
        name: "assessment_answers_submission_question_unique",
      }
    );
    await queryInterface.addIndex("AssessmentAnswers", ["submissionId"], {
      name: "assessment_answers_submission_id",
    });
    await queryInterface.addIndex("AssessmentAnswers", ["questionId"], {
      name: "assessment_answers_question_id",
    });
    await queryInterface.addIndex("AssessmentAnswers", ["gradedBy"], {
      name: "assessment_answers_graded_by",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("AssessmentAnswers");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_AssessmentAnswers_gradingSource";'
    );
  },
};