const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Submission = sequelize.define(
  "Submission",
  {
    // =====================================================
    // SUBMISSION ID
    // =====================================================

    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // =====================================================
    // ASSIGNMENT ID
    // =====================================================

    assignmentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =====================================================
    // STUDENT ID
    // =====================================================

    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =====================================================
    // SUBMISSION CONTENT
    // =====================================================

    content: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // =====================================================
    // SUBMISSION STATUS
    // =====================================================

    status: {
      type: DataTypes.ENUM(
        "submitted",
        "graded"
      ),
      allowNull: false,
      defaultValue: "submitted",
    },


    marks: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // =====================================================
    // SUBMITTED AT
    // =====================================================

    submittedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: true,

    indexes: [
      {
        fields: ["assignmentId"],
      },

      {
        fields: ["studentId"],
      },

      {
        fields: ["status"],
      },

      {
        // One student can have only
        // one submission for one assignment.
        unique: true,
        fields: [
          "assignmentId",
          "studentId",
        ],
      },
    ],
  }
);

module.exports = Submission;