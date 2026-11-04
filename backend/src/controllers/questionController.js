const asyncHandler = require("../middleware/asyncHandler");

const {
  listQuestionsService,
  createQuestionService,
  updateQuestionService,
  deleteQuestionService,
  reorderQuestionsService,
} = require("../services/questionService");

const {
  addAttachmentsService,
  deleteAttachmentService,
  getAttachmentFileService,
} = require("../services/attachmentService");

// =====================================================
// QUESTIONS
// =====================================================

const listQuestions = asyncHandler(async (req, res) => {
  const questions = await listQuestionsService(req.user, req.params.id);

  return res.status(200).json({
    success: true,
    data: questions,
  });
});

const createQuestion = asyncHandler(async (req, res) => {
  const question = await createQuestionService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(201).json({
    success: true,
    message: "Question added successfully.",
    data: question,
  });
});

const updateQuestion = asyncHandler(async (req, res) => {
  const question = await updateQuestionService(
    req.user,
    req.params.questionId,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Question updated successfully.",
    data: question,
  });
});

const deleteQuestion = asyncHandler(async (req, res) => {
  const result = await deleteQuestionService(
    req.user,
    req.params.questionId
  );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

const reorderQuestions = asyncHandler(async (req, res) => {
  const questions = await reorderQuestionsService(
    req.user,
    req.params.id,
    req.body.questionIds
  );

  return res.status(200).json({
    success: true,
    message: "Questions reordered successfully.",
    data: questions,
  });
});

// =====================================================
// TEACHER FILES (resources, instructions, question files)
// =====================================================
// The route runs the upload middleware first, so the files
// are in req.files and the other fields are in req.body.

const addAttachments = asyncHandler(async (req, res) => {
  const attachments = await addAttachmentsService(
    req.user,
    req.params.id,
    req.body,
    req.files
  );

  return res.status(201).json({
    success: true,
    message: "Files uploaded successfully.",
    data: attachments,
  });
});

const deleteAttachment = asyncHandler(async (req, res) => {
  const result = await deleteAttachmentService(
    req.user,
    req.params.attachmentId
  );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// Sends the file only after the service checked the
// permission. The files are in a private folder.
const downloadAttachment = asyncHandler(async (req, res, next) => {
  const file = await getAttachmentFileService(
    req.user,
    req.params.attachmentId
  );

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");

  return res.download(file.filePath, file.fileName, (error) => {
    if (error && !res.headersSent) {
      next(error);
    }
  });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  reorderQuestions,
  addAttachments,
  deleteAttachment,
  downloadAttachment,
};