const {
  createSchoolService,
  getAllSchoolsService,
  getSchoolByIdService,
  updateSchoolService,
  deleteSchoolService,
  activateSchoolService,
} = require("../services/schoolService");

const asyncHandler = require("../middleware/asyncHandler");
const { sendList } = require("../utils/listQuery");

// =====================================================
// CREATE SCHOOL
// =====================================================

const createSchool = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    address,
  } = req.body;

  const school = await createSchoolService({
    creator: req.user,
    name,
    email,
    phone,
    address,
  });

  return res.status(201).json({
    success: true,
    message: "School created successfully.",
    data: school,
  });
});

// =====================================================
// GET ALL SCHOOLS
// =====================================================

// const getAllSchools = asyncHandler(async (req, res) => {
//   const schools =
//     await getAllSchoolsService(req.user);

//   return res.status(200).json({
//     success: true,
//     data: schools,
//   });
// });


const getAllSchools = asyncHandler(async (req, res) => {
  const result = await getAllSchoolsService(req.user, req.query);

  return sendList(res, result);
});

 

// =====================================================
// GET SINGLE SCHOOL
// =====================================================

const getSchoolById = asyncHandler(async (req, res) => {
  const school =
    await getSchoolByIdService({
      creator: req.user,
      schoolId: req.params.id,
    });

  return res.status(200).json({
    success: true,
    data: school,
  });
});

// =====================================================
// UPDATE SCHOOL
// =====================================================

const updateSchool = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    address,
    status,
  } = req.body;

  const school =
    await updateSchoolService({
      creator: req.user,
      schoolId: req.params.id,
      name,
      email,
      phone,
      address,
      status,
    });

  return res.status(200).json({
    success: true,
    message: "School updated successfully.",
    data: school,
  });
});

// =====================================================
// DELETE / DEACTIVATE SCHOOL
// =====================================================

const deleteSchool = asyncHandler(async (req, res) => {
  const school =
    await deleteSchoolService({
      creator: req.user,
      schoolId: req.params.id,
    });

  return res.status(200).json({
    success: true,
    message: "School deactivated successfully.",
    data: school,
  });
});

// =====================================================
// ACTIVATE SCHOOL
// =====================================================

const activateSchool = asyncHandler(async (req, res) => {
  const result = await activateSchoolService({
    creator: req.user,
    schoolId: req.params.id,
  });

  return res.status(200).json({
    success: true,
    message: result.message,
    data: result.school,
  });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createSchool,
  getAllSchools,
  getSchoolById,
  updateSchool,
  deleteSchool,
  activateSchool,
};
