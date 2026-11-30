const asyncHandler = require("../middleware/asyncHandler")
const { sendList } = require("../utils/listQuery");
const {
  createSubjectService,
  getSubjectsService,
  getSubjectByIdService,
  updateSubjectService,
  deleteSubjectService,
  activateSubjectService,
  deactivateSubjectService,
} = require("../services/subjectService");

// =========================
// CREATE SUBJECT
// =========================

const createSubject = asyncHandler(async (req, res) => {
  const subject = await createSubjectService(
    req.body,
    req.user
  );

  res.status(201).json({
    success: true,
    message: "Subject created successfully",
    data: subject,
  });
});


// =========================
// GET ALL SUBJECTS
// =========================

// const getSubjects = asyncHandler(async (req, res) => {
//   const subjects = await getSubjectsService(req.user);

//   res.status(200).json({
//     success: true,
//     data: subjects,
//   });
// });
const getSubjects = asyncHandler(async (req, res) => {
  const result = await getSubjectsService(req.user, req.query);

  return sendList(res, result);
});


// =========================
// GET SUBJECT BY ID
// =========================

const getSubjectById = asyncHandler(async (req, res) => {
  const subject = await getSubjectByIdService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    data: subject,
  });
});


// =========================
// UPDATE SUBJECT
// =========================

const updateSubject = asyncHandler(async (req, res) => {
  const subject = await updateSubjectService(
    req.params.id,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Subject updated successfully",
    data: subject,
  });
});


// =========================
// DELETE SUBJECT
// =========================

const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await deleteSubjectService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Subject deleted successfully",
    data: subject,
  });
});


// =========================
// ACTIVATE SUBJECT
// =========================

const activateSubject = asyncHandler(async (req, res) => {
  const subject = await activateSubjectService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Subject activated successfully",
    data: subject,
  });
});


// =========================
// DEACTIVATE SUBJECT
// =========================

const deactivateSubject = asyncHandler(async (req, res) => {
  const subject = await deactivateSubjectService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Subject deactivated successfully",
    data: subject,
  });
});


module.exports = {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
  activateSubject,
  deactivateSubject,
};