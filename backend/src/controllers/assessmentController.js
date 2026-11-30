const asyncHandler = require("../middleware/asyncHandler");

const {
  getAssessmentsService,
  getAssessmentByIdService,
  createAssessmentService,
  updateAssessmentService,
  publishAssessmentService,
  unscheduleAssessmentService,
  closeAssessmentService,
  archiveAssessmentService,
  restoreAssessmentService,
  deleteDraftAssessmentService,
  updateTargetsService,
} = require("../services/assessmentService");
const { listEnrolledStudentsService } = require("../services/assessmentLookupService");

// =====================================================
// GET ASSESSMENTS (list, filtered by the user's role)
// =====================================================
// Query is cleaned by listAssessmentsQuerySchema, so it is
// read from req.validated.query (Express 5 does not allow
// replacing req.query).

const getAssessments = asyncHandler(async (req, res) => {
  const result = await getAssessmentsService(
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
// GET ONE ASSESSMENT
// =====================================================

const getAssessmentById = asyncHandler(async (req, res) => {
  const assessment = await getAssessmentByIdService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    data: assessment,
  });
});

// =====================================================
// CREATE ASSESSMENT (saved as a draft)
// =====================================================

const createAssessment = asyncHandler(async (req, res) => {
  const assessment = await createAssessmentService(req.user, req.body);

  return res.status(201).json({
    success: true,
    message: "Assessment created as a draft.",
    data: assessment,
  });
});

// =====================================================
// UPDATE ASSESSMENT
// =====================================================

const updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await updateAssessmentService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Assessment updated successfully.",
    data: assessment,
  });
});

// =====================================================
// PUBLISH NOW, OR SCHEDULE (when publishAt is sent)
// =====================================================

const publishAssessment = asyncHandler(async (req, res) => {
  const assessment = await publishAssessmentService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message:
      assessment.status === "scheduled"
        ? "Assessment scheduled successfully."
        : "Assessment published successfully.",
    data: assessment,
  });
});

// =====================================================
// SCHEDULED → DRAFT
// =====================================================

const unscheduleAssessment = asyncHandler(async (req, res) => {
  const assessment = await unscheduleAssessmentService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: "Assessment moved back to draft.",
    data: assessment,
  });
});

// =====================================================
// CLOSE
// =====================================================

const closeAssessment = asyncHandler(async (req, res) => {
  const assessment = await closeAssessmentService(req.user, req.params.id);

  return res.status(200).json({
    success: true,
    message: "Assessment closed successfully.",
    data: assessment,
  });
});

// =====================================================
// ARCHIVE
// =====================================================

const archiveAssessment = asyncHandler(async (req, res) => {
  const assessment = await archiveAssessmentService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: "Assessment archived successfully.",
    data: assessment,
  });
});

// =====================================================
// RESTORE (archived → closed / draft)
// =====================================================

const restoreAssessment = asyncHandler(async (req, res) => {
  const assessment = await restoreAssessmentService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: "Assessment restored successfully.",
    data: assessment,
  });
});

// =====================================================
// DELETE A DRAFT THAT WAS NEVER PUBLISHED
// =====================================================

const deleteAssessment = asyncHandler(async (req, res) => {
  const result = await deleteDraftAssessmentService(
    req.user,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// =====================================================
// CHANGE WHO CAN SEE THE ASSESSMENT
// =====================================================

const updateTargets = asyncHandler(async (req, res) => {
  const assessment = await updateTargetsService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Audience updated successfully.",
    data: assessment,
  });
});

const listEnrolledStudents = asyncHandler(async (req, res) => {
  const students = await listEnrolledStudentsService(req.user, req.params.classSubjectId);

  return res.status(200).json({ success: true, data: students });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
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
};