const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Assessment = sequelize.define(
  "Assessment",
  {
    // =========================
    // ASSESSMENT ID
    // =========================
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // =========================
    // SCHOOL (tenant isolation)
    // =========================
    // Always set by the service from the ClassSubject → Class.
    // Never trust a schoolId coming from the client.
    schoolId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // CLASS + SUBJECT + TEACHER LINK
    // =========================
    // Existing ClassSubject already links
    // class, subject and teacher.
    classSubjectId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // CREATED BY
    // =========================
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // =========================
    // TYPE
    // =========================
    type: {
      type: DataTypes.ENUM(
        "assignment",
        "quiz",
        "exam",
        "project"
      ),
      allowNull: false,
    },

    // =========================
    // BASIC CONTENT
    // =========================
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [3, 255],
      },
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    instructions: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // =========================
    // LIFECYCLE STATUS
    // =========================
    // draft     → only creator/admin can see
    // scheduled → will auto-publish at publishAt
    // published → visible to target students
    // closed    → no more attempts/submissions
    // archived  → hidden from normal lists
    status: {
      type: DataTypes.ENUM(
        "draft",
        "scheduled",
        "published",
        "closed",
        "archived"
      ),
      allowNull: false,
      defaultValue: "draft",
    },

    // =========================
    // AUDIENCE
    // =========================
    // class_subject → every active enrolled student
    // students      → only students in AssessmentTarget
    // groups        → only project groups in AssessmentTarget
    audienceType: {
      type: DataTypes.ENUM(
        "class_subject",
        "students",
        "groups"
      ),
      allowNull: false,
      defaultValue: "class_subject",
    },

    // =========================
    // SUBMISSION MODE
    // =========================
    // questions          → answers questions in the system
    // file               → uploads file(s) only
    // questions_and_file → both
    submissionMode: {
      type: DataTypes.ENUM(
        "questions",
        "file",
        "questions_and_file"
      ),
      allowNull: false,
      defaultValue: "questions",
    },

    // =========================
    // SCHEDULE
    // =========================
    // When to auto-publish (status = scheduled)
    publishAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // When students may begin
    startAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Normal deadline
    dueAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Hard stop (after this, nothing is accepted).
    // Between dueAt and closeAt = late period.
    closeAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    allowLateSubmission: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    latePenaltyPercent: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100,
      },
    },

    // =========================
    // TIMER + ATTEMPTS
    // =========================
    // NULL = untimed.
    // Expiry is calculated on the SERVER
    // from attempt.startedAt + durationMinutes.
    durationMinutes: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 1440,
      },
    },

    maxAttempts: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
        max: 20,
      },
    },

    // Can a student replace a submitted file/answer
    // before the deadline?
    allowResubmission: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    shuffleQuestions: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    shuffleOptions: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    // =========================
    // MARKS
    // =========================
    // Service keeps this in sync with
    // the sum of question marks when
    // the assessment uses questions.
    totalMarks: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },

    passingMarks: {
      type: DataTypes.DECIMAL(7, 2),
      allowNull: true,
      validate: {
        min: 0,
      },
    },

    // Optional weight in the final course grade (%)
    weightage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 100,
      },
    },

    // =========================
    // FILE SUBMISSION RULES
    // =========================
    maxFiles: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
        max: 5, // matches existing multer limit (files: 5)
      },
    },

    // =========================
    // GROUP PROJECT RULES
    // =========================
    isGroupSubmission: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    groupMinSize: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1 },
    },

    groupMaxSize: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1 },
    },

    // =========================
    // RESULT VISIBILITY
    // =========================
    // manual → teacher releases results by hand
    // auto   → released as soon as grading finishes
    resultReleaseMode: {
      type: DataTypes.ENUM("manual", "auto"),
      allowNull: false,
      defaultValue: "manual",
    },

    resultsReleased: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    resultsReleasedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    // =========================
    // DASHBOARD LOCK
    // =========================
    dashboardLockEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    showCorrectAnswers: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    showExplanations: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    // =========================
    // LIFECYCLE TIMESTAMPS
    // =========================
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    closedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    archivedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,

    // =========================
    // MODEL-LEVEL VALIDATION
    // =========================
    validate: {
      scheduleOrder() {
        if (
          this.startAt &&
          this.dueAt &&
          new Date(this.dueAt) <= new Date(this.startAt)
        ) {
          throw new Error(
            "Due date must be after the start date."
          );
        }

        if (
          this.dueAt &&
          this.closeAt &&
          new Date(this.closeAt) < new Date(this.dueAt)
        ) {
          throw new Error(
            "Close date cannot be before the due date."
          );
        }

        if (
          this.startAt &&
          this.closeAt &&
          new Date(this.closeAt) <= new Date(this.startAt)
        ) {
          throw new Error(
            "Close date must be after the start date."
          );
        }

        if (
          this.publishAt &&
          this.startAt &&
          new Date(this.startAt) < new Date(this.publishAt)
        ) {
          throw new Error(
            "Start date cannot be before the publish date."
          );
        }
      },

      scheduledNeedsPublishAt() {
        if (this.status === "scheduled" && !this.publishAt) {
          throw new Error(
            "A scheduled assessment needs a publish date."
          );
        }
      },

      passingMarksWithinTotal() {
        if (this.status === "draft") return;
        if (
          this.passingMarks !== null &&
          this.passingMarks !== undefined &&
          Number(this.passingMarks) > Number(this.totalMarks)
        ) {
          throw new Error(
            "Passing marks cannot be greater than total marks."
          );
        }
      },

      groupRules() {
        if (this.isGroupSubmission && this.type !== "project") {
          throw new Error(
            "Only project assessments can use group submission."
          );
        }

        if (this.audienceType === "groups" && !this.isGroupSubmission) {
          throw new Error(
            "Group audience requires group submission to be enabled."
          );
        }

        if (
          this.groupMinSize &&
          this.groupMaxSize &&
          Number(this.groupMinSize) > Number(this.groupMaxSize)
        ) {
          throw new Error(
            "Minimum group size cannot be greater than maximum group size."
          );
        }
      },

      lateRules() {
        if (
          !this.allowLateSubmission &&
          Number(this.latePenaltyPercent) > 0
        ) {
          throw new Error(
            "Late penalty requires late submission to be allowed."
          );
        }
      },
    },

    // =========================
    // INDEXES
    // =========================
    indexes: [
      { fields: ["schoolId"] },
      { fields: ["classSubjectId"] },
      { fields: ["createdBy"] },
      { fields: ["type"] },
      { fields: ["status"] },
      { fields: ["schoolId", "status"] },
      { fields: ["classSubjectId", "status"] },
      { fields: ["startAt"] },
      { fields: ["dueAt"] },
      { fields: ["publishAt"] },
    ],
  }
);

module.exports = Assessment;