"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("AssessmentQuestions", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },

      assessmentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Assessments", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      type: {
        type: Sequelize.ENUM(
          "mcq_single",
          "mcq_multiple",
          "true_false",
          "short_answer",
          "long_answer",
          "file_upload"
        ),
        allowNull: false,
      },

      questionText: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      explanation: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      marks: {
        type: Sequelize.DECIMAL(6, 2),
        allowNull: false,
        defaultValue: 1,
      },

      negativeMarks: {
        type: Sequelize.DECIMAL(6, 2),
        allowNull: false,
        defaultValue: 0,
      },

      acceptedAnswers: {
        type: Sequelize.JSONB,
        allowNull: true,
      },

      caseSensitive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      isRequired: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      orderIndex: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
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

    await queryInterface.addIndex("AssessmentQuestions", ["assessmentId"], {
      name: "assessment_questions_assessment_id",
    });
    await queryInterface.addIndex(
      "AssessmentQuestions",
      ["assessmentId", "orderIndex"],
      { name: "assessment_questions_assessment_id_order_index" }
    );
    await queryInterface.addIndex("AssessmentQuestions", ["type"], {
      name: "assessment_questions_type",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("AssessmentQuestions");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_AssessmentQuestions_type";'
    );
  },
};