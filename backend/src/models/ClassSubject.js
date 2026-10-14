const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const ClassSubject = sequelize.define(
  "ClassSubject",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    classId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    subjectId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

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
        // One subject can be assigned only once
        // to the same class with the same teacher.
        unique: true,
        fields: ["classId", "subjectId"],
      },

      {
        fields: ["subjectId"],
      },

      {
        fields: ["teacherId"],
      },

      {
        fields: ["status"],
      },
    ],
  }
);

module.exports = ClassSubject;