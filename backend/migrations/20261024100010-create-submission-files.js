"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("SubmissionFiles", {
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

      questionId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "AssessmentQuestions", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      originalName: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      storedName: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      fileUrl: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      mimeType: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      sizeBytes: {
        type: Sequelize.BIGINT,
        allowNull: false,
      },

      uploadedBy: {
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

    await queryInterface.addIndex("SubmissionFiles", ["submissionId"], {
      name: "submission_files_submission_id",
    });
    await queryInterface.addIndex("SubmissionFiles", ["questionId"], {
      name: "submission_files_question_id",
    });
    await queryInterface.addIndex("SubmissionFiles", ["uploadedBy"], {
      name: "submission_files_uploaded_by",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("SubmissionFiles");
  },
};