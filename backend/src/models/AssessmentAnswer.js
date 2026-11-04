const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AssessmentAnswer = sequelize.define(
  "AssessmentAnswer",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    submissionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    questionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // STUDENT RESPONSE
    // =========================
    // For mcq_single, mcq_multiple, true_false.
    // Example: ["option-uuid-1", "option-uuid-2"]
    selectedOptionIds: {
      type: DataTypes.JSONB,
      allowNull: true,
    },

    // For short_answer and long_answer
    answerText: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // =========================
    // GRADING
    // =========================
    // Can be NULL (not graded yet).
    // Can be negative when negative marking is used.
    // The service checks it against the question marks.
    marksAwarded: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: true,
    },

    // NULL for manually graded questions
    isCorrect: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },

    // auto   → system graded (MCQ, true/false, short answer key)
    // manual → teacher graded
    gradingSource: {
      type: DataTypes.ENUM("auto", "manual"),
      allowNull: true,
    },

    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    gradedBy: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    gradedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,

    validate: {
      selectedOptionsShape() {
        if (
          this.selectedOptionIds !== null &&
          this.selectedOptionIds !== undefined
        ) {
          if (
            !Array.isArray(this.selectedOptionIds) ||
            this.selectedOptionIds.some(
              (id) => typeof id !== "string"
            )
          ) {
            throw new Error(
              "Selected options must be an array of option IDs."
            );
          }
        }
      },

      manualNeedsGrader() {
        if (this.gradingSource === "manual" && !this.gradedBy) {
          throw new Error(
            "A manually graded answer needs a grader."
          );
        }
      },
    },

    indexes: [
      {
        // One answer per question per submission
        unique: true,
        fields: ["submissionId", "questionId"],
      },
      { fields: ["submissionId"] },
      { fields: ["questionId"] },
      { fields: ["gradedBy"] },
    ],
  }
);

module.exports = AssessmentAnswer;