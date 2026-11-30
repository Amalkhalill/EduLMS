const { DataTypes, Op } = require("sequelize");
const { sequelize } = require("../config/database");

const AssessmentSubmission = sequelize.define(
  "AssessmentSubmission",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // Tenant isolation (copied from the assessment by the service)
    schoolId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    assessmentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // OWNER
    // =========================
    // Individual: the student who attempts.
    // Group: the member who submitted for the group.
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // Filled only for group project submissions.
    groupId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // =========================
    // ATTEMPT / VERSION
    // =========================
    // 1, 2, 3 ... Each new attempt or resubmission
    // creates a new row. Old rows are kept as history.
    attemptNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
      },
    },

    // in_progress → started, still answering
    // submitted   → final submitted
    // superseded  → replaced by a newer attempt/resubmission
    status: {
      type: DataTypes.ENUM(
        "in_progress",
        "submitted",
        "superseded"
      ),
      allowNull: false,
      defaultValue: "in_progress",
    },

    // =========================
    // SERVER-CONTROLLED TIMER
    // =========================
    startedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },

    // startedAt + durationMinutes (capped by closeAt).
    // NULL when the assessment is untimed.
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // True when the server submitted it because time ended
    autoSubmitted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    dashboardLocked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    isLate: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    // Written text (project report, assignment notes)
    textResponse: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // =========================
    // GRADING PROGRESS
    // =========================
    gradingStatus: {
      type: DataTypes.ENUM(
        "pending",
        "partially_graded",
        "graded"
      ),
      allowNull: false,
      defaultValue: "pending",
    },
  },
  {
    timestamps: true,

    validate: {
      submittedNeedsDate() {
        if (this.status === "submitted" && !this.submittedAt) {
          throw new Error(
            "A submitted record needs a submission date."
          );
        }
      },

      expiryAfterStart() {
        if (
          this.expiresAt &&
          this.startedAt &&
          new Date(this.expiresAt) <= new Date(this.startedAt)
        ) {
          throw new Error(
            "Expiry time must be after the start time."
          );
        }
      },
    },

    indexes: [
      {
        // Individual: one row per student per attempt number
        unique: true,
        fields: ["assessmentId", "studentId", "attemptNumber"],
        where: { groupId: null },
        name: "assessment_submissions_individual_unique",
      },
      {
        unique: true,
        fields: ["studentId"],
        where: { status: "in_progress", dashboardLocked: true },
        name: "assessment_submissions_one_locked_active_per_student",
      },
      {
        // Group: one row per group per attempt number
        unique: true,
        fields: ["assessmentId", "groupId", "attemptNumber"],
        where: { groupId: { [Op.ne]: null } },
        name: "assessment_submissions_group_unique",
      },
      { fields: ["schoolId"] },
      { fields: ["assessmentId"] },
      { fields: ["studentId"] },
      { fields: ["groupId"] },
      { fields: ["status"] },
      { fields: ["gradingStatus"] },
      { fields: ["assessmentId", "status"] },
      { fields: ["expiresAt"] },
    ],
  }
);

module.exports = AssessmentSubmission;