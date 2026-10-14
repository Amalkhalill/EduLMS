const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const SubmissionAttachment = sequelize.define(
  "SubmissionAttachment",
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
    // SUBMISSION ID
    // =====================================================

    submissionId: {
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
        fields: ["submissionId"],
      },

      {
        fields: ["mimeType"],
      },
    ],
  }
);

module.exports = SubmissionAttachment;