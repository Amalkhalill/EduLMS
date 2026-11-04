const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const SubmissionFile = sequelize.define(
  "SubmissionFile",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    submissionId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // Filled when the file answers a file_upload question
    questionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // Name shown to users
    originalName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Unique name saved on disk by multer
    storedName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Example: /uploads/1730000000-123456.pdf
    fileUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    mimeType: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    sizeBytes: {
      type: DataTypes.BIGINT,
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    // Who uploaded it (important for group submissions)
    uploadedBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    timestamps: true,

    indexes: [
      { fields: ["submissionId"] },
      { fields: ["questionId"] },
      { fields: ["uploadedBy"] },
    ],
  }
);

module.exports = SubmissionFile;