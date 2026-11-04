const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AssessmentQuestionOption = sequelize.define(
  "AssessmentQuestionOption",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    questionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    optionText: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    // This is the ANSWER KEY.
    // Services must hide isCorrect from students
    // until results are released.
    isCorrect: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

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

    indexes: [
      { fields: ["questionId"] },
      { fields: ["questionId", "orderIndex"] },
    ],
  }
);

module.exports = AssessmentQuestionOption;