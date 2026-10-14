const asyncHandler = require("../middleware/asyncHandler");
const {
  createSubmissionService,
  getMySubmissionService,
  getAssignmentSubmissionsService,
  gradeSubmissionService,
} = require("../services/submissionService");

const createSubmission = asyncHandler(async (req, res) => {
  const submission = await createSubmissionService(
    req.params.assignmentId,
    req.body,
    req.user,
    req.files
  );

  res.status(201).json({
    success: true,
    message: "Assignment submitted successfully",
    data: submission,
  });
});

const getMySubmission = asyncHandler(async (req, res) => {
  const submission = await getMySubmissionService(
    req.params.assignmentId,
    req.user
  );

  res.status(200).json({
    success: true,
    data: submission,
  });
});

const getAssignmentSubmissions = asyncHandler(async (req, res) => {
  const submissions = await getAssignmentSubmissionsService(
    req.params.assignmentId,
    req.user
  );

  res.status(200).json({
    success: true,
    data: submissions,
  });
});

const gradeSubmission = asyncHandler(async (req, res) => {
  const submission = await gradeSubmissionService(
    req.params.assignmentId,
    req.params.submissionId,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Submission graded successfully",
    data: submission,
  });
});
module.exports = {
  createSubmission,
  getMySubmission,
  getAssignmentSubmissions,
  gradeSubmission,
};