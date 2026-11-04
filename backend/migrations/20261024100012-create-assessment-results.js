"use strict";
 
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("AssessmentResults", {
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
 
      autoMarks: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: false,
        defaultValue: 0,
      },
 
      // Total from teacher-graded questions PLUS fileMarks
      manualMarks: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: false,
        defaultValue: 0,
      },
 
      // Marks the teacher gave for the file / project work
      // (already included in manualMarks)
      fileMarks: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: false,
        defaultValue: 0,
      },
 
      latePenaltyMarks: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: false,
        defaultValue: 0,
      },
 
      finalMarks: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: false,
        defaultValue: 0,
      },
 
      totalMarks: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: false,
        defaultValue: 0,
      },
 
      percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
 
      isPassed: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      },
 
      grade: {
        type: Sequelize.STRING(10),
        allowNull: true,
      },
 
      feedback: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
 
      status: {
        type: Sequelize.ENUM("pending", "graded"),
        allowNull: false,
        defaultValue: "pending",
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
 
      isReleased: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
 
      releasedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
 
      releasedBy: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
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
      "AssessmentResults",
      ["submissionId", "studentId"],
      {
        unique: true,
        name: "assessment_results_submission_student_unique",
      }
    );
    await queryInterface.addIndex("AssessmentResults", ["schoolId"], {
      name: "assessment_results_school_id",
    });
    await queryInterface.addIndex("AssessmentResults", ["assessmentId"], {
      name: "assessment_results_assessment_id",
    });
    await queryInterface.addIndex("AssessmentResults", ["studentId"], {
      name: "assessment_results_student_id",
    });
    await queryInterface.addIndex(
      "AssessmentResults",
      ["assessmentId", "studentId"],
      { name: "assessment_results_assessment_id_student_id" }
    );
    await queryInterface.addIndex(
      "AssessmentResults",
      ["assessmentId", "status"],
      { name: "assessment_results_assessment_id_status" }
    );
    await queryInterface.addIndex(
      "AssessmentResults",
      ["studentId", "isReleased"],
      { name: "assessment_results_student_id_is_released" }
    );
 
    // Database-level safety rules
    await queryInterface.sequelize.query(`
      ALTER TABLE "AssessmentResults"
      ADD CONSTRAINT "assessment_results_final_within_total"
      CHECK ("finalMarks" >= 0 AND "finalMarks" <= "totalMarks");
    `);
 
    await queryInterface.sequelize.query(`
      ALTER TABLE "AssessmentResults"
      ADD CONSTRAINT "assessment_results_release_needs_graded"
      CHECK ("isReleased" = false OR "status" = 'graded');
    `);
 
    await queryInterface.sequelize.query(`
      ALTER TABLE "AssessmentResults"
      ADD CONSTRAINT "assessment_results_percentage_range"
      CHECK ("percentage" IS NULL OR ("percentage" >= 0 AND "percentage" <= 100));
    `);
 
    await queryInterface.sequelize.query(`
      ALTER TABLE "AssessmentResults"
      ADD CONSTRAINT "assessment_results_file_marks_non_negative"
      CHECK ("fileMarks" >= 0);
    `);
  },
 
  async down(queryInterface) {
    await queryInterface.dropTable("AssessmentResults");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_AssessmentResults_status";'
    );
  },
};
 