const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AssessmentQuestion = sequelize.define(
  "AssessmentQuestion",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    assessmentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // QUESTION TYPE
    // =========================
    // mcq_single   → one correct option
    // mcq_multiple → many correct options
    // true_false   → two options (True / False)
    // short_answer → typed short text (auto-gradable
    //                if acceptedAnswers is filled)
    // long_answer  → essay (manual grading)
    // file_upload  → student uploads a file (manual)
    type: {
      type: DataTypes.ENUM(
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
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    // Shown to students only after results are released
    explanation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    marks: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 0,
      },
    },

    // Marks deducted for a wrong MCQ answer (0 = none)
    negativeMarks: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },

    // =========================
    // SHORT ANSWER KEY
    // =========================
    // Example: ["Islamabad", "islamabad"]
    // NEVER send this to students.
    acceptedAnswers: {
      type: DataTypes.JSONB,
      allowNull: true,
    },

    caseSensitive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    isRequired: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },

    // Position of the question inside the assessment
    orderIndex: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
  },
  {
    timestamps: true,

    validate: {
      negativeNotAboveMarks() {
        if (Number(this.negativeMarks) > Number(this.marks)) {
          throw new Error(
            "Negative marks cannot be greater than question marks."
          );
        }
      },

      acceptedAnswersShape() {
        if (
          this.acceptedAnswers !== null &&
          this.acceptedAnswers !== undefined
        ) {
          if (
            !Array.isArray(this.acceptedAnswers) ||
            this.acceptedAnswers.some(
              (answer) => typeof answer !== "string"
            )
          ) {
            throw new Error(
              "Accepted answers must be an array of text values."
            );
          }
        }
      },
    },

    indexes: [
      { fields: ["assessmentId"] },
      { fields: ["assessmentId", "orderIndex"] },
      { fields: ["type"] },
    ],
  }
);

module.exports = AssessmentQuestion;