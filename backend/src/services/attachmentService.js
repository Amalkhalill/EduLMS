// =====================================================
// ATTACHMENT SERVICE
// =====================================================
// Teacher files for an assessment (resources, instruction
// sheets, question files).
//
// Files live in a PRIVATE folder. Each file has a download
// URL that goes through getAttachmentFileService, so only
// people who may see the assessment can open it.
//
// Download URL format (the route is created later):
//   /api/assessments/attachments/:attachmentId/download
// =====================================================

const crypto = require("crypto");
const fs = require("fs");
const { Op } = require("sequelize");

const {
  AssessmentAttachment,
  AssessmentQuestion,
  AssessmentSubmission,
} = require("../models");

const AppError = require("../utils/AppError");
const access = require("../utils/assessmentAccess");

const {
  removeUploadedFiles,
  removeStoredFile,
  resolveStoredFilePath,
  toFileRecord,
} = require("../middleware/assessmentUpload");

const {
  hasStudentWork,
  loadAssessmentForStudent,
} = require("./assessmentService");

const MAX_ATTACHMENTS_PER_ASSESSMENT = 20;

const buildDownloadUrl = (attachmentId) =>
  `/api/assessments/attachments/${attachmentId}/download`;

// =====================================================
// ADD FILES
// =====================================================
// If anything fails, the files that were just uploaded are
// deleted so no orphan files stay on the disk.
// =====================================================

const addAttachmentsService = async (
  currentUser,
  assessmentId,
  { kind = "resource", questionId = null } = {},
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

    const assessment = await access.loadAssessmentForManager(
      currentUser,
      assessmentId
    );

    if (assessment.status === "archived") {
      throw new AppError(
        "Files cannot be added to an archived assessment.",
        409,
        "ASSESSMENT_NOT_EDITABLE"
      );
    }
    if (await hasStudentWork(assessment.id)) {
      throw new AppError(
        "Files cannot be changed after students have started.",
        409,
        "ASSESSMENT_HAS_SUBMISSIONS"
      );
    }

    if (kind === "question") {
      const question = await AssessmentQuestion.findOne({
        where: { id: questionId, assessmentId: assessment.id },
        attributes: ["id"],
      });

      if (!question) {
        throw new AppError(
          "Question not found in this assessment.",
          404,
          "QUESTION_NOT_FOUND"
        );
      }

      // A question file changes what students see.
      if (await hasStudentWork(assessment.id)) {
        throw new AppError(
          "Question files cannot be changed after students have started.",
          409,
          "ASSESSMENT_HAS_SUBMISSIONS"
        );
      }
    }

    const existing = await AssessmentAttachment.count({
      where: { assessmentId: assessment.id },
    });

    if (existing + files.length > MAX_ATTACHMENTS_PER_ASSESSMENT) {
      throw new AppError(
        `An assessment can have at most ${MAX_ATTACHMENTS_PER_ASSESSMENT} files.`,
        400,
        "TOO_MANY_ATTACHMENTS"
      );
    }

    // The id is created here so the download URL can be saved
    // together with the row.
    const rows = files.map((file) => {
      const id = crypto.randomUUID();

      return {
        id,
        assessmentId: assessment.id,
        questionId: kind === "question" ? questionId : null,
        kind,
        ...toFileRecord(file),
        fileUrl: buildDownloadUrl(id),
        uploadedBy: currentUser.id,
      };
    });

    return await AssessmentAttachment.bulkCreate(rows);
  } catch (error) {
    await removeUploadedFiles(files || []);
    throw error;
  }
};

// =====================================================
// DELETE ONE FILE
// =====================================================

const deleteAttachmentService = async (currentUser, attachmentId) => {
  const attachment = await AssessmentAttachment.findByPk(attachmentId);

  if (!attachment) {
    throw new AppError(
      "Attachment not found.",
      404,
      "ATTACHMENT_NOT_FOUND"
    );
  }

  const assessment = await access.loadAssessmentForManager(
    currentUser,
    attachment.assessmentId
  );

  if (assessment.status === "archived") {
    throw new AppError(
      "Files of an archived assessment cannot be removed.",
      409,
      "ASSESSMENT_NOT_EDITABLE"
    );
  }

    if (await hasStudentWork(assessment.id)) 
   {
    throw new AppError(
      "Question files cannot be changed after students have started.",
      409,
      "ASSESSMENT_HAS_SUBMISSIONS"
    );
  }

  await attachment.destroy();
  await removeStoredFile(attachment.storedName);

  return { message: "Attachment deleted successfully." };
};

// =====================================================
// DOWNLOAD (permission check, then the controller sends
// the file with res.download)
// =====================================================
// Managers: same rules as managing the assessment.
// Students: the assessment must be visible to them. Files
// attached to a question are only available after the
// student (or their group) has started an attempt, so exam
// questions cannot be read in advance.
// =====================================================

const getAttachmentFileService = async (currentUser, attachmentId) => {
  const attachment = await AssessmentAttachment.findByPk(attachmentId);

  if (!attachment) {
    throw new AppError(
      "Attachment not found.",
      404,
      "ATTACHMENT_NOT_FOUND"
    );
  }

  if (currentUser.role === "student") {
    const { assessment, eligibility } = await loadAssessmentForStudent(
      currentUser,
      attachment.assessmentId
    );

    if (attachment.kind === "question") {
      const owner = [{ studentId: currentUser.id }];

      if (eligibility.groupId) {
        owner.push({ groupId: eligibility.groupId });
      }

      const started = await AssessmentSubmission.findOne({
        where: { assessmentId: assessment.id, [Op.or]: owner },
        attributes: ["id"],
      });

      if (!started) {
        throw new AppError(
          "Attachment not found.",
          404,
          "ATTACHMENT_NOT_FOUND"
        );
      }
    }
  } else {
    await access.loadAssessmentForManager(
      currentUser,
      attachment.assessmentId
    );
  }

  const filePath = resolveStoredFilePath(attachment.storedName);

  if (!fs.existsSync(filePath)) {
    throw new AppError(
      "The file is no longer available.",
      404,
      "FILE_MISSING"
    );
  }

  return {
    filePath,
    fileName: attachment.originalName,
    mimeType: attachment.mimeType,
  };
};

module.exports = {
  MAX_ATTACHMENTS_PER_ASSESSMENT,
  buildDownloadUrl,
  addAttachmentsService,
  deleteAttachmentService,
  getAttachmentFileService,
};