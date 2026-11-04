const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const ProjectGroup = sequelize.define(
  "ProjectGroup",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // Tenant isolation. Set by the service, never by the client.
    schoolId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // A group belongs to one class + subject,
    // so it can be reused for several projects.
    classSubjectId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100],
      },
    },

    // Group leader (must also be an active member).
    // The service checks this.
    leaderId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    createdBy: {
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
        // Same group name cannot repeat in one class subject
        unique: true,
        fields: ["classSubjectId", "name"],
      },
      { fields: ["schoolId"] },
      { fields: ["classSubjectId"] },
      { fields: ["leaderId"] },
      { fields: ["createdBy"] },
      { fields: ["status"] },
    ],
  }
);

module.exports = ProjectGroup;