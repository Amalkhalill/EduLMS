const express = require("express");

const protect = require("../middleware/authMiddleware")
const authorize = require("../middleware/roleMiddleware");
const { uploadFiles } = require("../middleware/assessmentUpload");

const { validate, validateParams } = require("../validators/validationHelpers");
const {
  gateManagerUpload,
  gateStudentUpload,
} = require("../middleware/assessmentUploadGate");

const {
  createAssessmentSchema,
  updateAssessmentSchema,
  publishAssessmentSchema,
  updateTargetsSchema,
  listAssessmentsQuerySchema,
} = require("../validators/assessmentValidators");

const {
  createQuestionSchema,
  updateQuestionSchema,
  reorderQuestionsSchema,
  attachmentSchema,
} = require("../validators/questionValidators");

const {
  saveAnswersSchema,
  submitAssessmentSchema,
  submissionFileSchema,
  contributionsSchema,
  gradeAnswersSchema,
  finalizeSubmissionSchema,
  releaseResultsSchema,
  listSubmissionsQuerySchema,
} = require("../validators/submissionValidators");

const {
  getAssessments,
  getAssessmentById,
  createAssessment,
  updateAssessment,
  publishAssessment,
  unscheduleAssessment,
  closeAssessment,
  archiveAssessment,
  restoreAssessment,
  deleteAssessment,
  updateTargets,
  listEnrolledStudents,
} = require("../controllers/assessmentController");

const {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  reorderQuestions,
  addAttachments,
  deleteAttachment,
  downloadAttachment,
} = require("../controllers/questionController");

const {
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
} = require("../controllers/submissionController");

const {
  getGradingOverview,
  listSubmissions,
  getSubmissionForGrading,
  gradeAnswers,
  finalizeSubmission,
  getAssessmentResults,
  releaseResults,
  withdrawResults,
} = require("../controllers/gradingContoller");

const router = express.Router();

// =====================================================
// ROLES
// =====================================================
// The services check the details (school, own class
// subject, enrolled student...). The route only blocks the
// wrong kind of user early.

const MANAGERS = ["super_admin", "admin", "teacher"];
const EVERYONE = ["super_admin", "admin", "teacher", "student"];
const STUDENT = ["student"];

// =====================================================
// IMPORTANT: ORDER OF ROUTES
// =====================================================
// Fixed paths (my-results, attachments, submission-files,
// questions) come BEFORE the "/:id" paths. Otherwise Express
// would read the word "attachments" as an assessment id.

// =====================================================
// STUDENT: MY RELEASED RESULTS (all assessments)
// =====================================================

router.get(
  "/my-results",
  protect,
  authorize(...STUDENT),
  validate(listAssessmentsQuerySchema, "query"),
  getMyResults
);

router.get(
  "/dashboard-lock",
   protect,
   authorize(...STUDENT),
   getDashboardLock
);


// =====================================================
// FILE DOWNLOADS (permission is checked in the service)
// =====================================================

router.get(
  "/attachments/:attachmentId/download",
  protect,
  authorize(...EVERYONE),
  validateParams("attachmentId"),
  downloadAttachment
);

router.get(
  "/submission-files/:fileId/download",
  protect,
  authorize(...EVERYONE),
  validateParams("fileId"),
  downloadSubmissionFile
);

// =====================================================
// DELETE ONE FILE
// =====================================================

router.delete(
  "/attachments/:attachmentId",
  protect,
  authorize(...MANAGERS),
  validateParams("attachmentId"),
  deleteAttachment
);

router.delete(
  "/submission-files/:fileId",
  protect,
  authorize(...STUDENT),
  validateParams("fileId"),
  deleteSubmissionFile
);

// =====================================================
// ONE QUESTION (edit / delete)
// =====================================================

router.put(
  "/questions/:questionId",
  protect,
  authorize(...MANAGERS),
  validateParams("questionId"),
  validate(updateQuestionSchema),
  updateQuestion
);

router.delete(
  "/questions/:questionId",
  protect,
  authorize(...MANAGERS),
  validateParams("questionId"),
  deleteQuestion
);

// =====================================================
// ASSESSMENTS: LIST + CREATE
// =====================================================

router.get(
  "/",
  protect,
  authorize(...EVERYONE),
  validate(listAssessmentsQuerySchema, "query"),
  getAssessments
);

router.post(
  "/",
  protect,
  authorize(...MANAGERS),
  validate(createAssessmentSchema),
  createAssessment
);




router.get(
  "/class-subjects/:classSubjectId/students",
  protect,
  authorize(...MANAGERS),
  validateParams("classSubjectId"),
  listEnrolledStudents
);
// =====================================================
// ONE ASSESSMENT
// =====================================================

router.get(
  "/:id",
  protect,
  authorize(...EVERYONE),
  validateParams("id"),
  getAssessmentById
);

router.put(
  "/:id",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(updateAssessmentSchema),
  updateAssessment
);

// Only a draft that was never published can be deleted
router.delete(
  "/:id",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  deleteAssessment
);

// =====================================================
// LIFECYCLE
// =====================================================

// Publish now, or schedule when publishAt is sent
router.patch(
  "/:id/publish",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(publishAssessmentSchema),
  publishAssessment
);

router.patch(
  "/:id/unschedule",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  unscheduleAssessment
);

router.patch(
  "/:id/close",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  closeAssessment
);

router.patch(
  "/:id/archive",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  archiveAssessment
);

router.patch(
  "/:id/restore",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  restoreAssessment
);

// Who can see the assessment (class / selected students / groups)
router.put(
  "/:id/targets",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(updateTargetsSchema),
  updateTargets
);

// =====================================================
// QUESTIONS OF AN ASSESSMENT
// =====================================================

router.get(
  "/:id/questions",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  listQuestions
);

router.post(
  "/:id/questions",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(createQuestionSchema),
  createQuestion
);

// Send every question id in the new order
router.put(
  "/:id/questions/order",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(reorderQuestionsSchema),
  reorderQuestions
);

// =====================================================
// TEACHER FILES (resources, instructions, question files)
// =====================================================
// Multipart form: field "files" (up to 5), plus kind and
// questionId. Uploaded files are removed again when the
// fields are not valid.

router.post(
  "/:id/attachments",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  gateManagerUpload,
  uploadFiles("files"),
  validate(attachmentSchema),
  addAttachments
);

// =====================================================
// STUDENT: ATTEMPT (start, save, submit)
// =====================================================

router.post(
  "/:id/attempt/start",
  protect,
  authorize(...STUDENT),
  validateParams("id"),
  startAttempt
);

router.get(
  "/:id/attempt",
  protect,
  authorize(...STUDENT),
  validateParams("id"),
  getAttempt
);

router.put(
  "/:id/attempt/answers",
  protect,
  authorize(...STUDENT),
  validateParams("id"),
  validate(saveAnswersSchema),
  saveAnswers
);

router.post(
  "/:id/attempt/submit",
  protect,
  authorize(...STUDENT),
  validateParams("id"),
  validate(submitAssessmentSchema),
  submitAttempt
);

// Multipart form: field "files", optional questionId
router.post(
  "/:id/attempt/files",
  protect,
  authorize(...STUDENT),
  validateParams("id"),
  gateStudentUpload,
  uploadFiles("files"),
  validate(submissionFileSchema),
  uploadSubmissionFiles
);

// Group projects: who did what
router.put(
  "/:id/attempt/contributions",
  protect,
  authorize(...STUDENT),
  validateParams("id"),
  validate(contributionsSchema),
  saveContributions
);

// =====================================================
// STUDENT: MY SUBMITTED WORK
// =====================================================

router.get(
  "/:id/my-submission",
  protect,
  authorize(...STUDENT),
  validateParams("id"),
  getMySubmission
);

router.get(
  "/:id/my-submission/:submissionId",
  protect,
  authorize(...STUDENT),
  validateParams("id", "submissionId"),
  getMySubmission
);

// =====================================================
// TEACHER: SUBMISSIONS AND GRADING
// =====================================================

router.get(
  "/:id/grading/overview",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  getGradingOverview
);

router.get(
  "/:id/submissions",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(listSubmissionsQuerySchema, "query"),
  listSubmissions
);

router.get(
  "/:id/submissions/:submissionId",
  protect,
  authorize(...MANAGERS),
  validateParams("id", "submissionId"),
  getSubmissionForGrading
);

// Marks for written / file questions
router.put(
  "/:id/submissions/:submissionId/answers",
  protect,
  authorize(...MANAGERS),
  validateParams("id", "submissionId"),
  validate(gradeAnswersSchema),
  gradeAnswers
);

// Final result per student (feedback, grade, file marks)
router.patch(
  "/:id/submissions/:submissionId/finalize",
  protect,
  authorize(...MANAGERS),
  validateParams("id", "submissionId"),
  validate(finalizeSubmissionSchema),
  finalizeSubmission
);

// =====================================================
// TEACHER: RESULTS
// =====================================================

router.get(
  "/:id/results",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(listSubmissionsQuerySchema, "query"),
  getAssessmentResults
);

router.post(
  "/:id/results/release",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(releaseResultsSchema),
  releaseResults
);

router.post(
  "/:id/results/withdraw",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(releaseResultsSchema),
  withdrawResults
);

module.exports = router;