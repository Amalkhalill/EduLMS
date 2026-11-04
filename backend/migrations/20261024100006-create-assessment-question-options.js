"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("AssessmentQuestionOptions", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },

      questionId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "AssessmentQuestions", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      optionText: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      isCorrect: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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

    await queryInterface.addIndex(
      "AssessmentQuestionOptions",
      ["questionId"],
      { name: "assessment_question_options_question_id" }
    );
    await queryInterface.addIndex(
      "AssessmentQuestionOptions",
      ["questionId", "orderIndex"],
      { name: "assessment_question_options_question_id_order_index" }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("AssessmentQuestionOptions");
  },
};