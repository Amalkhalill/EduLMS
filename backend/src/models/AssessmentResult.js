const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AssessmentResult = sequelize.define(
  "AssessmentResult",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // Tenant isolation (set by the service)
    schoolId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    assessmentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    submissionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // The student who owns this result.
    // In a group project each member gets a row.
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // MARKS BREAKDOWN
    // =========================
    // Total from auto-graded questions
    autoMarks: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: false,
      defaultValue: 0,
    },

    // Total from manually graded questions / file work
    manualMarks: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: false,
      defaultValue: 0,
    },
    fileMarks: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },

    // Marks lost because of late submission
    latePenaltyMarks: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },

    // Final marks after penalty (never below 0)
    finalMarks: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },

    // Snapshot of assessment.totalMarks when graded,
    // so old results stay correct if the assessment changes.
    totalMarks: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },

    percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 100,
      },
    },

    isPassed: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },

    // Optional letter grade, for example "A", "B+"
    grade: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },

    // Overall teacher feedback for this student
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // =========================
    // GRADING STATUS
    // =========================
    // pending → waiting for manual grading
    // graded  → all marks are final
    status: {
      type: DataTypes.ENUM("pending", "graded"),
      allowNull: false,
      defaultValue: "pending",
    },

    gradedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    gradedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // =========================
    // RELEASE (student visibility)
    // =========================
    // Student can see marks and feedback
    // only when isReleased = true.
    isReleased: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    releasedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    releasedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    timestamps: true,

    validate: {
      finalWithinTotal() {
        if (Number(this.finalMarks) > Number(this.totalMarks)) {
          throw new Error(
            "Final marks cannot be greater than total marks."
          );
        }
      },

      gradedNeedsGrader() {
        if (this.status === "graded" && !this.gradedAt) {
          throw new Error(
            "A graded result needs a graded date."
          );
        }
      },

      releasedNeedsGraded() {
        if (this.isReleased && this.status !== "graded") {
          throw new Error(
            "Only graded results can be released."
          );
        }
      },
    },

    indexes: [
      {
        // One result per student per submission
        unique: true,
        fields: ["submissionId", "studentId"],
      },
      { fields: ["schoolId"] },
      { fields: ["assessmentId"] },
      { fields: ["studentId"] },
      { fields: ["assessmentId", "studentId"] },
      { fields: ["assessmentId", "status"] },
      { fields: ["studentId", "isReleased"] },
    ],
  }
);

module.exports = AssessmentResult;