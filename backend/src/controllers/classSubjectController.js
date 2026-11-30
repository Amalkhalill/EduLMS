const asyncHandler =require("../middleware/asyncHandler");

const {
  createClassSubjectService,
  getClassSubjectsService,
  getClassSubjectByIdService,
  changeTeacherService,
  removeTeacherService,
  activateClassSubjectService,
} = require("../services/classSubjectService");
const { sendList } = require("../utils/listQuery");
// =====================================================
// CREATE / ASSIGN CLASS SUBJECT
// =====================================================

const createClassSubject = asyncHandler(async (req, res) => {
  const classSubject = await createClassSubjectService(
    req.body,
    req.user
  );

  res.status(201).json({
    success: true,
    message: "Teacher assigned to subject successfully",
    data: classSubject,
  });
});

// =====================================================
// GET ALL CLASS SUBJECTS
// =====================================================

// const getClassSubjects = asyncHandler(async (req, res) => {
//   const classSubjects = await getClassSubjectsService(req.user);

//   res.status(200).json({
//     success: true,
//     data: classSubjects,
//   });
// });
const getClassSubjects = asyncHandler(async (req, res) => {
  const result = await getClassSubjectsService(req.user, req.query);

  return sendList(res, result);
});

// =====================================================
// GET CLASS SUBJECT BY ID
// =====================================================

const getClassSubjectById = asyncHandler(async (req, res) => {
  const classSubject = await getClassSubjectByIdService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    data: classSubject,
  });
});

// =====================================================
// CHANGE TEACHER
// =====================================================

const changeTeacher = asyncHandler(async (req, res) => {
  const { teacherId } = req.body;

  const classSubject = await changeTeacherService(
    req.params.id,
    teacherId,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Teacher changed successfully",
    data: classSubject,
  });
});

// =====================================================
// REMOVE TEACHER / DEACTIVATE
// =====================================================

const removeTeacher = asyncHandler(async (req, res) => {
  const classSubject = await removeTeacherService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Teacher removed successfully",
    data: classSubject,
  });
});

// =====================================================
// ACTIVATE CLASS SUBJECT
// =====================================================

const activateClassSubject = asyncHandler(async (req, res) => {
  const classSubject = await activateClassSubjectService(
    req.params.id,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Class subject activated successfully",
    data: classSubject,
  });
});

module.exports = {
  createClassSubject,
  getClassSubjects,
  getClassSubjectById,
  changeTeacher,
  removeTeacher,
  activateClassSubject,
};