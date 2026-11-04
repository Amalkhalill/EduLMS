const asyncHandler = require("../middleware/asyncHandler");

const {
  listSubmissionsService,
  getGradingOverviewService,
  getSubmissionForGradingService,
  gradeAnswersService,
  finalizeSubmissionService,
} = require("../services/gradingService");

const {
  releaseResultsService,
  withdrawResultsService,
  getAssessmentResultsService,
} = require("../services/resultService");

// =====================================================
// OVERVIEW (how many submitted, graded, who is missing)
// =====================================================

const getGradingOverview = asyncHandler(async (req, res) => {
  const overview = await getGradingOverviewService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    data: overview,
  });
});

// =====================================================
// LIST SUBMISSIONS OF AN ASSESSMENT
// =====================================================

const listSubmissions = asyncHandler(async (req, res) => {
  const result = await listSubmissionsService(
    req.user,
    req.params.id,
    req.validated?.query || {}
  );

  return res.status(200).json({
    success: true,
    data: result.items,
    pagination: result.pagination,
  });
});

// =====================================================
// ONE SUBMISSION IN FULL (grading screen)
// =====================================================

const getSubmissionForGrading = asyncHandler(async (req, res) => {
  const submission = await getSubmissionForGradingService(
    req.user,
    req.params.id,
    req.params.submissionId
  );

  return res.status(200).json({
    success: true,
    data: submission,
  });
});

// =====================================================
// GRADE ANSWERS (marks per question)
// =====================================================

const gradeAnswers = asyncHandler(async (req, res) => {
  const submission = await gradeAnswersService(
    req.user,
    req.params.id,
    req.params.submissionId,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Answers graded successfully.",
    data: submission,
  });
});

// =====================================================
// FINALIZE RESULTS OF A SUBMISSION
// =====================================================

const finalizeSubmission = asyncHandler(async (req, res) => {
  const submission = await finalizeSubmissionService(
    req.user,
    req.params.id,
    req.params.submissionId,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Result finalized successfully.",
    data: submission,
  });
});

// =====================================================
// RESULT TABLE + STATISTICS
// =====================================================

const getAssessmentResults = asyncHandler(async (req, res) => {
  const result = await getAssessmentResultsService(
    req.user,
    req.params.id,
    req.validated?.query || {}
  );

  return res.status(200).json({
    success: true,
    data: {
      assessment: result.assessment,
      statistics: result.statistics,
      results: result.items,
    },
    pagination: result.pagination,
  });
});

// =====================================================
// RELEASE RESULTS TO STUDENTS
// =====================================================

const releaseResults = asyncHandler(async (req, res) => {
  const result = await releaseResultsService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: `${result.released} result(s) released.`,
    data: result,
  });
});

// =====================================================
// WITHDRAW RELEASED RESULTS
// =====================================================

const withdrawResults = asyncHandler(async (req, res) => {
  const result = await withdrawResultsService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: `${result.withdrawn} result(s) withdrawn.`,
    data: result,
  });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getGradingOverview,
  listSubmissions,
  getSubmissionForGrading,
  gradeAnswers,
  finalizeSubmission,
  getAssessmentResults,
  releaseResults,
  withdrawResults,
};