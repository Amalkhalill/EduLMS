const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AssignmentAttachment = sequelize.define(
  "AssignmentAttachment",
  {
    // =====================================================
    // ATTACHMENT ID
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
    // ORIGINAL FILE NAME
    // =====================================================

    fileName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // =====================================================
    // FILE URL
    // =====================================================

    fileUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    // =====================================================
    // STORAGE FILE KEY
    // =====================================================

    fileKey: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // =====================================================
    // MIME TYPE
    // =====================================================

    mimeType: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // =====================================================
    // FILE SIZE
    // =====================================================

    fileSize: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
  },
  {
    timestamps: true,

    indexes: [
      {
        fields: ["assignmentId"],
      },

      {
        fields: ["mimeType"],
      },
    ],
  }
);

module.exports = AssignmentAttachment;