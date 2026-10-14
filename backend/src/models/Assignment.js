const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Assignment = sequelize.define(
  "Assignment",
  {
    // =====================================================
    // ASSIGNMENT ID
    // =====================================================

    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // =====================================================
    // TITLE
    // =====================================================

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // =====================================================
    // DESCRIPTION
    // =====================================================

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // =====================================================
    // CLASS SUBJECT
    // =====================================================

    classSubjectId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =====================================================
    // DUE DATE
    // =====================================================

    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    // =====================================================
    // TOTAL MARKS
    // =====================================================

    totalMarks: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    // =====================================================
    // STATUS
    // =====================================================

    status: {
      type: DataTypes.ENUM(
        "draft",
        "published",
        "closed"
      ),
      allowNull: false,
      defaultValue: "draft",
    },
  },
  {
    timestamps: true,

    indexes: [
      {
        fields: ["classSubjectId"],
      },

      {
        fields: ["dueDate"],
      },

      {
        fields: ["status"],
      },
    ],
  }
);

module.exports = Assignment;