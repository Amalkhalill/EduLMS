const asyncHandler = require("../middleware/asyncHandler");

const {
  startAttemptService,
  getAttemptService,
  saveAnswersService,
  submitAttemptService,
  getMySubmissionService,
  getDashboardLockService,
} = require("../services/submissionService");

const {
  uploadSubmissionFilesService,
  deleteSubmissionFileService,
  getSubmissionFileService,
  saveContributionsService,
} = require("../services/submissionFileService");

const { getMyResultsService } = require("../services/resultService");

// =====================================================
// START (or resume) AN ATTEMPT
// =====================================================
// Returns the questions WITHOUT the answer key, the answers
// saved so far, and the timer from the server.

const startAttempt = asyncHandler(async (req, res) => {
  const attempt = await startAttemptService(req.user, req.params.id);

  return res.status(200).json({
    success: true,
    data: attempt,
  });
});

// =====================================================
// RELOAD THE RUNNING ATTEMPT (after a page refresh)
// =====================================================

const getAttempt = asyncHandler(async (req, res) => {
  const attempt = await getAttemptService(req.user, req.params.id);

  return res.status(200).json({
    success: true,
    data: attempt,
  });
});

// =====================================================
// SAVE ANSWERS (can be called many times)
// =====================================================

const saveAnswers = asyncHandler(async (req, res) => {
  const result = await saveAnswersService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Answers saved.",
    data: result,
  });
});

// =====================================================
// SUBMIT
// =====================================================
// If the time was already over, the server has submitted the
// saved work. That is not an error, so the answer is 200 and
// data.autoSubmitted tells the browser what happened.

const submitAttempt = asyncHandler(async (req, res) => {
  const result = await submitAttemptService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: result.message,
    data: {
      autoSubmitted: result.autoSubmitted,
      submission: result.submission,
    },
  });
});

// =====================================================
// MY SUBMITTED WORK (latest, or one attempt by id)
// =====================================================
// Marks and feedback appear only after the result is released.

const getMySubmission = asyncHandler(async (req, res) => {
  const submission = await getMySubmissionService(
    req.user,
    req.params.id,
    req.params.submissionId || null
  );

  return res.status(200).json({
    success: true,
    data: submission,
  });
});

// =====================================================
// MY RELEASED RESULTS (all assessments)
// =====================================================

const getMyResults = asyncHandler(async (req, res) => {
  const result = await getMyResultsService(
    req.user,
    req.validated?.query || {}
  );

  return res.status(200).json({
    success: true,
    data: result.items,
    pagination: result.pagination,
  });
});

// =====================================================
// SUBMISSION FILES
// =====================================================
// The route runs the upload middleware first (files are in
// req.files, the optional questionId is in req.body).

const uploadSubmissionFiles = asyncHandler(async (req, res) => {
  const files = await uploadSubmissionFilesService(
    req.user,
    req.params.id,
    req.body,
    req.files
  );

  return res.status(201).json({
    success: true,
    message: "Files uploaded successfully.",
    data: files,
  });
});

const deleteSubmissionFile = asyncHandler(async (req, res) => {
  const result = await deleteSubmissionFileService(
    req.user,
    req.params.fileId
  );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// Students download their own files, teachers download the
// files of the assessments they manage.
const downloadSubmissionFile = asyncHandler(async (req, res, next) => {
  const file = await getSubmissionFileService(
    req.user,
    req.params.fileId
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
// GROUP CONTRIBUTIONS
// =====================================================

const saveContributions = asyncHandler(async (req, res) => {
  const contributions = await saveContributionsService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Contributions saved.",
    data: contributions,
  });
});

const getDashboardLock = asyncHandler(async (req, res) => {
  // protect already calculated it for this request
  const lock = req.dashboardLock ?? (await getDashboardLockService(req.user));

  return res.status(200).json({ success: true, data: lock });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  startAttempt,
  getAttempt,
  saveAnswers,
  submitAttempt,
  getMySubmission,
  getMyResults,
  uploadSubmissionFiles,
  deleteSubmissionFile,
  downloadSubmissionFile,
  saveContributions,
  getDashboardLock,
};