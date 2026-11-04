const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const ProjectGroupMember = sequelize.define(
  "ProjectGroupMember",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    groupId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    role: {
      type: DataTypes.ENUM("leader", "member"),
      allowNull: false,
      defaultValue: "member",
    },

    // "removed" keeps history instead of deleting the row.
    status: {
      type: DataTypes.ENUM("active", "removed"),
      allowNull: false,
      defaultValue: "active",
    },

    joinedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },

    removedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,

    indexes: [
      {
        // A student can be in a group only once
        unique: true,
        fields: ["groupId", "studentId"],
      },
      { fields: ["groupId"] },
      { fields: ["studentId"] },
      { fields: ["status"] },
    ],
  }
);

module.exports = ProjectGroupMember;