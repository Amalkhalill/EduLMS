const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AssessmentAttachment = sequelize.define(
  "AssessmentAttachment",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    assessmentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // Optional: file belongs to one specific question
    questionId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // resource    → reading material for students
    // instruction → instruction sheet / rubric
    // question    → image or file used inside a question
    kind: {
      type: DataTypes.ENUM(
        "resource",
        "instruction",
        "question"
      ),
      allowNull: false,
      defaultValue: "resource",
    },

    // Name shown to users
    originalName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Name saved on disk by multer (unique)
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

    uploadedBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    timestamps: true,

    validate: {
      questionKindMatches() {
        if (this.kind === "question" && !this.questionId) {
          throw new Error(
            "A question attachment needs a questionId."
          );
        }
      },
    },

    indexes: [
      { fields: ["assessmentId"] },
      { fields: ["questionId"] },
      { fields: ["uploadedBy"] },
      { fields: ["assessmentId", "kind"] },
    ],
  }
);

module.exports = AssessmentAttachment;