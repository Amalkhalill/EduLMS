const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const StudentSubject = sequelize.define(
  "StudentSubject",
  {
    // =========================
    // STUDENT SUBJECT ID
    // =========================

    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // =========================
    // STUDENT
    // =========================

    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // CLASS SUBJECT
    // =========================

    classSubjectId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // STATUS
    // =========================

    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: false,
      defaultValue: "active",
    },
  },
  {
    timestamps: true,

    indexes: [
      {
        // A student cannot be enrolled
        // in the same ClassSubject twice.
        unique: true,
        fields: [
          "studentId",
          "classSubjectId",
        ],
      },

      // Helps queries for a student's subjects.
      {
        fields: ["studentId"],
      },

      // Helps queries for students
      // enrolled in a ClassSubject.
      {
        fields: ["classSubjectId"],
      },

      {
        fields: ["status"],
      },
    ],
  }
);

module.exports = StudentSubject;