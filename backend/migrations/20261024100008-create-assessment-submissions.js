"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("AssessmentSubmissions", {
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

      assessmentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Assessments", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      studentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      groupId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "ProjectGroups", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      attemptNumber: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },

      status: {
        type: Sequelize.ENUM("in_progress", "submitted", "superseded"),
        allowNull: false,
        defaultValue: "in_progress",
      },

      startedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },

      expiresAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      submittedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      autoSubmitted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      isLate: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      textResponse: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      gradingStatus: {
        type: Sequelize.ENUM("pending", "partially_graded", "graded"),
        allowNull: false,
        defaultValue: "pending",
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

    // Individual submissions: one row per student per attempt number
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "assessment_submissions_individual_unique"
      ON "AssessmentSubmissions" ("assessmentId", "studentId", "attemptNumber")
      WHERE "groupId" IS NULL;
    `);

    // Group submissions: one row per group per attempt number
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "assessment_submissions_group_unique"
      ON "AssessmentSubmissions" ("assessmentId", "groupId", "attemptNumber")
      WHERE "groupId" IS NOT NULL;
    `);

    await queryInterface.addIndex("AssessmentSubmissions", ["schoolId"], {
      name: "assessment_submissions_school_id",
    });
    await queryInterface.addIndex("AssessmentSubmissions", ["assessmentId"], {
      name: "assessment_submissions_assessment_id",
    });
    await queryInterface.addIndex("AssessmentSubmissions", ["studentId"], {
      name: "assessment_submissions_student_id",
    });
    await queryInterface.addIndex("AssessmentSubmissions", ["groupId"], {
      name: "assessment_submissions_group_id",
    });
    await queryInterface.addIndex("AssessmentSubmissions", ["status"], {
      name: "assessment_submissions_status",
    });
    await queryInterface.addIndex("AssessmentSubmissions", ["gradingStatus"], {
      name: "assessment_submissions_grading_status",
    });
    await queryInterface.addIndex(
      "AssessmentSubmissions",
      ["assessmentId", "status"],
      { name: "assessment_submissions_assessment_id_status" }
    );
    await queryInterface.addIndex("AssessmentSubmissions", ["expiresAt"], {
      name: "assessment_submissions_expires_at",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("AssessmentSubmissions");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_AssessmentSubmissions_status";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_AssessmentSubmissions_gradingStatus";'
    );
  },
};