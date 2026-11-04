const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const AssessmentTarget = sequelize.define(
  "AssessmentTarget",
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

    // =========================
    // TARGET TYPE
    // =========================
    targetType: {
      type: DataTypes.ENUM("student", "group"),
      allowNull: false,
    },

    // Used when targetType = "student"
    studentId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // Used when targetType = "group"
    // (ProjectGroup model comes in a later batch)
    groupId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
  },
  {
    timestamps: true,

    validate: {
      exactlyOneTarget() {
        if (this.targetType === "student") {
          if (!this.studentId || this.groupId) {
            throw new Error(
              "A student target needs studentId only."
            );
          }
        }

        if (this.targetType === "group") {
          if (!this.groupId || this.studentId) {
            throw new Error(
              "A group target needs groupId only."
            );
          }
        }
      },
    },

    indexes: [
      {
        // Same student cannot be targeted twice
        unique: true,
        fields: ["assessmentId", "studentId"],
      },
      {
        // Same group cannot be targeted twice
        unique: true,
        fields: ["assessmentId", "groupId"],
      },
      { fields: ["assessmentId"] },
      { fields: ["studentId"] },
      { fields: ["groupId"] },
    ],
  }
);

module.exports = AssessmentTarget;