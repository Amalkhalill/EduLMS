"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Assessments", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },

      schoolId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Schools", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      classSubjectId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "ClassSubjects", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      createdBy: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      type: {
        type: Sequelize.ENUM("assignment", "quiz", "exam", "project"),
        allowNull: false,
      },

      title: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      instructions: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM(
          "draft",
          "scheduled",
          "published",
          "closed",
          "archived"
        ),
        allowNull: false,
        defaultValue: "draft",
      },

      audienceType: {
        type: Sequelize.ENUM("class_subject", "students", "groups"),
        allowNull: false,
        defaultValue: "class_subject",
      },

      submissionMode: {
        type: Sequelize.ENUM("questions", "file", "questions_and_file"),
        allowNull: false,
        defaultValue: "questions",
      },

      publishAt: { type: Sequelize.DATE, allowNull: true },
      startAt: { type: Sequelize.DATE, allowNull: true },
      dueAt: { type: Sequelize.DATE, allowNull: true },
      closeAt: { type: Sequelize.DATE, allowNull: true },

      allowLateSubmission: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      latePenaltyPercent: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      durationMinutes: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },

      maxAttempts: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },

      allowResubmission: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      shuffleQuestions: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      shuffleOptions: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      totalMarks: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: false,
        defaultValue: 0,
      },

      passingMarks: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: true,
      },

      weightage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },

      maxFiles: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },

      isGroupSubmission: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      groupMinSize: { type: Sequelize.INTEGER, allowNull: true },
      groupMaxSize: { type: Sequelize.INTEGER, allowNull: true },

      resultReleaseMode: {
        type: Sequelize.ENUM("manual", "auto"),
        allowNull: false,
        defaultValue: "manual",
      },

      resultsReleased: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      resultsReleasedAt: { type: Sequelize.DATE, allowNull: true },

      showCorrectAnswers: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      showExplanations: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      publishedAt: { type: Sequelize.DATE, allowNull: true },
      closedAt: { type: Sequelize.DATE, allowNull: true },
      archivedAt: { type: Sequelize.DATE, allowNull: true },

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

    await queryInterface.addIndex("Assessments", ["schoolId"], {
      name: "assessments_school_id",
    });
    await queryInterface.addIndex("Assessments", ["classSubjectId"], {
      name: "assessments_class_subject_id",
    });
    await queryInterface.addIndex("Assessments", ["createdBy"], {
      name: "assessments_created_by",
    });
    await queryInterface.addIndex("Assessments", ["type"], {
      name: "assessments_type",
    });
    await queryInterface.addIndex("Assessments", ["status"], {
      name: "assessments_status",
    });
    await queryInterface.addIndex("Assessments", ["schoolId", "status"], {
      name: "assessments_school_id_status",
    });
    await queryInterface.addIndex(
      "Assessments",
      ["classSubjectId", "status"],
      { name: "assessments_class_subject_id_status" }
    );
    await queryInterface.addIndex("Assessments", ["startAt"], {
      name: "assessments_start_at",
    });
    await queryInterface.addIndex("Assessments", ["dueAt"], {
      name: "assessments_due_at",
    });
    await queryInterface.addIndex("Assessments", ["publishAt"], {
      name: "assessments_publish_at",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("Assessments");

    const enums = [
      "enum_Assessments_type",
      "enum_Assessments_status",
      "enum_Assessments_audienceType",
      "enum_Assessments_submissionMode",
      "enum_Assessments_resultReleaseMode",
    ];

    for (const name of enums) {
      await queryInterface.sequelize.query(
        `DROP TYPE IF EXISTS "${name}";`
      );
    }
  },
};