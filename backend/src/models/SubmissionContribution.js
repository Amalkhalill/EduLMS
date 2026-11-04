const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const SubmissionContribution = sequelize.define(
  "SubmissionContribution",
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

    // The group member this contribution is about
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // What this member did
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    // Optional share of work (0 to 100).
    // The service can check that the total is not above 100.
    contributionPercent: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 100,
      },
    },

    // Who wrote this entry
    declaredBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    timestamps: true,

    indexes: [
      {
        // One contribution entry per member per submission
        unique: true,
        fields: ["submissionId", "studentId"],
      },
      { fields: ["submissionId"] },
      { fields: ["studentId"] },
    ],
  }
);

module.exports = SubmissionContribution;