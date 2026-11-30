const {
  createClassService,
  getClassesService,
  getClassByIdService,
  updateClassService,
  assignTeacherService,
  removeTeacherService,
  deactivateClassService,
  activateClassService,
} = require("../services/classService");

const asyncHandler = require("../middleware/asyncHandler");
const { sendList } = require("../utils/listQuery");

// =====================================================
// CREATE CLASS
// =====================================================

const createClass = asyncHandler(async (req, res) => {
  const { name, code, schoolId } = req.body;

  const classRecord = await createClassService({
    creator: req.user,
    name,
    code,
    schoolId,
  });

  return res.status(201).json({
    success: true,
    message: "Class created successfully.",
    data: classRecord,
  });
});

// =====================================================
// GET CLASSES
// =====================================================

const getClasses = asyncHandler(async (req, res) => {
  const result = await getClassesService(req.user, req.query);

  return sendList(res, result);
});





// const getClasses = asyncHandler(async (req, res) => {
//   const classes = await getClassesService(
//     req.user
//   );

//   return res.status(200).json({
//     success: true,
//     data: classes,
//   });
// });

// =====================================================
// GET ONE CLASS
// =====================================================

const getClassById = asyncHandler(async (req, res) => {
  const classRecord =
    await getClassByIdService(
      req.user,
      req.params.id
    );

  return res.status(200).json({
    success: true,
    data: classRecord,
  });
});

// =====================================================
// UPDATE CLASS
// =====================================================

const updateClass = asyncHandler(async (req, res) => {
  const classRecord =
    await updateClassService(
      req.user,
      req.params.id,
      req.body
    );

  return res.status(200).json({
    success: true,
    message: "Class updated successfully.",
    data: classRecord,
  });
});

// =====================================================
// ASSIGN TEACHER
// =====================================================

const assignTeacher = asyncHandler(async (req, res) => {
  const { teacherId } = req.body;

  const classRecord =
    await assignTeacherService(
      req.user,
      req.params.id,
      teacherId
    );

  return res.status(200).json({
    success: true,
    message: "Teacher assigned successfully.",
    data: classRecord,
  });
});

// =====================================================
// REMOVE TEACHER
// =====================================================

const removeTeacher = asyncHandler(async (req, res) => {
  const classRecord =
    await removeTeacherService(
      req.user,
      req.params.id
    );

  return res.status(200).json({
    success: true,
    message: "Teacher removed successfully.",
    data: classRecord,
  });
});

// =====================================================
// DEACTIVATE CLASS
// =====================================================

const deactivateClass = asyncHandler(async (req, res) => {
  const result =
    await deactivateClassService(
      req.user,
      req.params.id
    );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// =====================================================
// ACTIVATE CLASS
// =====================================================

const activateClass = asyncHandler(async (req, res) => {
  const result =
    await activateClassService(
      req.user,
      req.params.id
    );

  return res.status(200).json({
    success: true,
    message: result.message,
  });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createClass,
  getClasses,
  getClassById,
  updateClass,
  assignTeacher,
  removeTeacher,
  deactivateClass,
  activateClass,
};
