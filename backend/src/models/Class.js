const { DataTypes, Op } = require("sequelize");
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
      {
        // One teacher can be class teacher of only ONE active class.
        unique: true,
        fields: ["teacherId"],
        where: { status: "active", teacherId: { [Op.ne]: null } },
        name: "classes_one_active_class_per_teacher",
      },
    ],
  }
);

module.exports = Class;

