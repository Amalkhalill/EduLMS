const asyncHandler = require("../middleware/asyncHandler");

const {
  createAssignmentService,
  getAssignmentsService,
  getAssignmentByIdService,
  updateAssignmentService,
  closeAssignmentService,
} = require("../services/assignmentService");

// =====================================================
// CREATE ASSIGNMENT
// =====================================================

const createAssignment = asyncHandler(async (req, res) => {
  console.log("BODY:", req.body);
  console.log("FILES:", req.files);
  const assignment = await createAssignmentService(
    req.body,
    req.user,
    req.files
  );

  res.status(201).json({
    success: true,
    message: "Assignment created successfully",
    data: assignment,
  });
});

// =====================================================
// GET ALL ASSIGNMENTS
// =====================================================

const getAssignments = asyncHandler(async (req, res) => {
  const assignments = await getAssignmentsService(
    req.user,
    req.query
  );

  res.status(200).json({
    success: true,
    message: "Assignments fetched successfully",
    data: assignments,
  });
});

// =====================================================
// GET ASSIGNMENT BY ID
// =====================================================

const getAssignmentById = asyncHandler(async (req, res) => {
  const assignment = await getAssignmentByIdService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Assignment fetched successfully",
    data: assignment,
  });
});

// =====================================================
// UPDATE ASSIGNMENT
// =====================================================

const updateAssignment = asyncHandler(async (req, res) => {
  const assignment = await updateAssignmentService(
    req.params.id,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Assignment updated successfully",
    data: assignment,
  });
});

// =====================================================
// CLOSE ASSIGNMENT
// =====================================================

const closeAssignment = asyncHandler(async (req, res) => {
  const assignment = await closeAssignmentService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Assignment closed successfully",
    data: assignment,
  });
});

// =====================================================
// EXPORT CONTROLLERS
// =====================================================

module.exports = {
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignment,
  closeAssignment,
};