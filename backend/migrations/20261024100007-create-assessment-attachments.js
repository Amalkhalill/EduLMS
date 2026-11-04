"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("AssessmentAttachments", {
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

      questionId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "AssessmentQuestions", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      kind: {
        type: Sequelize.ENUM("resource", "instruction", "question"),
        allowNull: false,
        defaultValue: "resource",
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

    await queryInterface.addIndex("AssessmentAttachments", ["assessmentId"], {
      name: "assessment_attachments_assessment_id",
    });
    await queryInterface.addIndex("AssessmentAttachments", ["questionId"], {
      name: "assessment_attachments_question_id",
    });
    await queryInterface.addIndex("AssessmentAttachments", ["uploadedBy"], {
      name: "assessment_attachments_uploaded_by",
    });
    await queryInterface.addIndex(
      "AssessmentAttachments",
      ["assessmentId", "kind"],
      { name: "assessment_attachments_assessment_id_kind" }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("AssessmentAttachments");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_AssessmentAttachments_kind";'
    );
  },
};