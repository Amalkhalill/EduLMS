// =====================================================
// SUBMISSION FILE + CONTRIBUTION SERVICE
// =====================================================
// Student files for a submission, and the "who did what"
// notes of a group project.
//
// Files live in the PRIVATE folder. The download URL is:
//   /api/assessments/submission-files/:fileId/download
// =====================================================

const crypto = require("crypto");
const fs = require("fs");

const { sequelize } = require("../config/database");

const {
  SubmissionFile,
  SubmissionContribution,
  AssessmentQuestion,
  AssessmentSubmission,
  ProjectGroupMember,
} = require("../models");

const AppError = require("../utils/AppError");
const access = require("../utils/assessmentAccess");

const {
  removeUploadedFiles,
  removeStoredFile,
  resolveStoredFilePath,
  toFileRecord,
} = require("../middleware/assessmentUpload");

const { loadAssessmentForStudent } = require("./assessmentService");

const {
  MODES_WITH_FILES,
  loadOwnerContext,
  requireInProgress,
  getOrCreateAttempt,
} = require("./submissionService");

const buildDownloadUrl = (fileId) =>
  `/api/assessments/submission-files/${fileId}/download`;

const toFileView = (file) => ({
  id: file.id,
  questionId: file.questionId,
  originalName: file.originalName,
  mimeType: file.mimeType, 
  sizeBytes: file.sizeBytes,
  fileUrl: file.fileUrl,
  createdAt: file.createdAt,
});

// =====================================================
// UPLOAD
// =====================================================
// questionId empty → the main file of the assessment
// questionId given → the answer of a file_upload question
//
// A "file only" assignment starts its attempt with the first
// upload. A quiz / exam must be started first (the timer
// begins at the start).
// =====================================================

const uploadSubmissionFilesService = async (
  student,
  assessmentId,
  { questionId = null } = {},
  files = []
) => {
  try {
    if (!files || files.length === 0) {
      throw new AppError(
        "At least one file is required.",
        400,
        "FILE_REQUIRED"
      );
    }

    const ctx = await loadOwnerContext(student, assessmentId);
    const { assessment } = ctx;

    if (questionId) {
      const question = await AssessmentQuestion.findOne({
        where: { id: questionId, assessmentId: assessment.id },
        attributes: ["id", "type"],
      });

      if (!question) {
        throw new AppError(
          "Question not found in this assessment.",
          404,
          "QUESTION_NOT_FOUND"
        );
      }

      if (question.type !== "file_upload") {
        throw new AppError(
          "This question does not accept files.",
          400,
          "NOT_A_FILE_QUESTION"
        );
      }
    } else if (!MODES_WITH_FILES.includes(assessment.submissionMode)) {
      throw new AppError(
        "This assessment does not accept a file submission.",
        400,
        "FILES_NOT_ALLOWED"
      );
    }

    const submission =
      assessment.submissionMode === "file" && !ctx.inProgress && !ctx.expiredNow
        ? await getOrCreateAttempt(ctx)
        : requireInProgress(ctx);

    const existing = await SubmissionFile.count({
      where: { submissionId: submission.id, questionId: questionId || null },
    });

    if (existing + files.length > Number(assessment.maxFiles)) {
      throw new AppError(
        `You can upload at most ${assessment.maxFiles} file(s) here.`,
        400,
        "TOO_MANY_FILES"
      );
    }

    const rows = files.map((file) => {
      const id = crypto.randomUUID();

      return {
        id,
        submissionId: submission.id,
        questionId: questionId || null,
        ...toFileRecord(file),
        fileUrl: buildDownloadUrl(id),
        uploadedBy: student.id,
      };
    });

    const created = await SubmissionFile.bulkCreate(rows);

    return created.map(toFileView);
  } catch (error) {
    await removeUploadedFiles(files || []);
    throw error;
  }
};

// =====================================================
// DELETE (only from the running attempt)
// =====================================================

const deleteSubmissionFileService = async (student, fileId) => {
  const file = await SubmissionFile.findByPk(fileId);

  if (!file) {
    throw new AppError("File not found.", 404, "FILE_NOT_FOUND");
  }

  const submission = await AssessmentSubmission.findByPk(file.submissionId);

  if (!submission) {
    throw new AppError("File not found.", 404, "FILE_NOT_FOUND");
  }

  const ctx = await loadOwnerContext(student, submission.assessmentId);

  // The file must belong to this student's (or group's) work.
  if (!ctx.rows.some((row) => String(row.id) === String(submission.id))) {
    throw new AppError("File not found.", 404, "FILE_NOT_FOUND");
  }

  if (!ctx.inProgress || String(ctx.inProgress.id) !== String(submission.id)) {
    throw new AppError(
      "Files can only be removed from an attempt that is still running.",
      409,
      "SUBMISSION_LOCKED"
    );
  }

  await file.destroy();
  await removeStoredFile(file.storedName);

  return { message: "File deleted successfully." };
};

// =====================================================
// DOWNLOAD (permission check, the controller sends the file)
// =====================================================
// Student: only files of his own work (or his group's).
// Manager: files of assessments he can manage.
// =====================================================

const getSubmissionFileService = async (currentUser, fileId) => {
  const file = await SubmissionFile.findByPk(fileId);

  if (!file) {
    throw new AppError("File not found.", 404, "FILE_NOT_FOUND");
  }

  const submission = await AssessmentSubmission.findByPk(file.submissionId);

  if (!submission) {
    throw new AppError("File not found.", 404, "FILE_NOT_FOUND");
  }

  if (currentUser.role === "student") {
    const { eligibility } = await loadAssessmentForStudent(
      currentUser,
      submission.assessmentId
    );

    const owns = submission.groupId
      ? String(eligibility.groupId) === String(submission.groupId)
      : String(submission.studentId) === String(currentUser.id);

    if (!owns) {
      throw new AppError("File not found.", 404, "FILE_NOT_FOUND");
    }
  } else {
    await access.loadAssessmentForManager(
      currentUser,
      submission.assessmentId
    );
  }

  const filePath = resolveStoredFilePath(file.storedName);

  if (!fs.existsSync(filePath)) {
    throw new AppError(
      "The file is no longer available.",
      404,
      "FILE_MISSING"
    );
  }

  return {
    filePath,
    fileName: file.originalName,
    mimeType: file.mimeType,
  };
};

// =====================================================
// GROUP CONTRIBUTIONS
// =====================================================
// Any active member can write the notes for all members while
// the attempt is running. The total of the percentages
// cannot go above 100.
// =====================================================

const saveContributionsService = async (student, assessmentId, data) => {
  const ctx = await loadOwnerContext(student, assessmentId);

  if (!ctx.isGroup) {
    throw new AppError(
      "Contributions are only used by group projects.",
      400,
      "NOT_A_GROUP_ASSESSMENT"
    );
  }

  const submission = requireInProgress(ctx);

  const members = await ProjectGroupMember.findAll({
    where: { groupId: ctx.eligibility.groupId, status: "active" },
    attributes: ["studentId"],
  });

  const memberIds = new Set(members.map((m) => String(m.studentId)));

  for (const item of data.contributions) {
    if (!memberIds.has(String(item.studentId))) {
      throw new AppError(
        "A contribution is for someone who is not a member of the group.",
        400,
        "NOT_A_GROUP_MEMBER"
      );
    }
  }

  await sequelize.transaction(async (transaction) => {
    for (const item of data.contributions) {
      const existing = await SubmissionContribution.findOne({
        where: { submissionId: submission.id, studentId: item.studentId },
        transaction,
      });

      const values = {
        description: item.description,
        contributionPercent:
          item.contributionPercent !== undefined
            ? item.contributionPercent
            : null,
        declaredBy: student.id,
      };

      if (existing) {
        await existing.update(values, { transaction });
      } else {
        await SubmissionContribution.create(
          {
            submissionId: submission.id,
            studentId: item.studentId,
            ...values,
          },
          { transaction }
        );
      }
    }

    const all = await SubmissionContribution.findAll({
      where: { submissionId: submission.id },
      transaction,
    });

    const total = all.reduce(
      (sum, row) => sum + (Number(row.contributionPercent) || 0),
      0
    );

    if (total > 100.0001) {
      throw new AppError(
        "The contribution percentages add up to more than 100.",
        400,
        "CONTRIBUTION_TOTAL_TOO_HIGH"
      );
    }
  });

  const saved = await SubmissionContribution.findAll({
    where: { submissionId: submission.id },
  });

  return saved.map((row) => ({
    studentId: row.studentId,
    description: row.description,
    contributionPercent: row.contributionPercent,
  }));
};

module.exports = {
  buildDownloadUrl,
  uploadSubmissionFilesService,
  deleteSubmissionFileService,
  getSubmissionFileService,
  saveContributionsService,
};