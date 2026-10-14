const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Class = sequelize.define(
  "Class",
  {
    // =========================
    // CLASS ID
    // =========================
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // =========================
    // CLASS NAME
    // =========================
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // =========================
    // CLASS CODE
    // =========================
    code: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // =========================
    // SCHOOL
    // =========================
    // Every class belongs to one school.
    schoolId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // TEACHER
    // =========================
    // Temporary class-level teacher relation.
    //
    // IMPORTANT:
    // This is NOT unique anymore.
    //
    // Therefore:
    // One teacher → many classes
    //
    // Later, when Subjects API is implemented,
    // teacher assignment will move to a proper
    // Class + Subject + Teacher junction model.
    teacherId: {
      type: DataTypes.UUID,
      allowNull: true,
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

    // =========================
    // INDEXES
    // =========================
    indexes: [
      {
        // Prevent duplicate class codes
        // inside the same school.
        unique: true,
        fields: ["schoolId", "code"],
      },

      {
        // Helps queries that filter classes
        // by teacher.
        fields: ["teacherId"],
      },

      {
        // Helps queries that filter classes
        // by school.
        fields: ["schoolId"],
      },
    ],
  }
);

module.exports = Class;

