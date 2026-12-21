const express = require("express");

const protect = require("../middleware/authMiddleware");
const { validate, validateParams } = require("../validators/validationHelpers");
const {
  createSchoolSchema,
  updateSchoolSchema,
} = require("../validators/coreValidators");

const {
  createSchool,
  getAllSchools,
  getSchoolById,
  updateSchool,
  deleteSchool,
  activateSchool,
} = require("../controllers/schoolController");

const router = express.Router();

// The services check that the user is a super admin (or the school's own admin).
router.post("/", protect, validate(createSchoolSchema), createSchool);
router.get("/", protect, getAllSchools);

router.get("/:id", protect, validateParams("id"), getSchoolById);
router.put("/:id", protect, validateParams("id"), validate(updateSchoolSchema), updateSchool);
router.delete("/:id", protect, validateParams("id"), deleteSchool);
router.patch("/:id/activate", protect, validateParams("id"), activateSchool);

module.exports = router;




// const express = require("express");

// const protect = require("../middleware/authMiddleware");

// const {
//   createSchool,
//   getAllSchools,
//   getSchoolById,
//   updateSchool,
//   deleteSchool,
//    activateSchool,
// } = require("../controllers/schoolController");

// const router = express.Router();

// // =====================================================
// // SCHOOL CRUD
// // =====================================================

// // CREATE SCHOOL
// // Only authenticated user can reach controller.
// // Service checks that user is super_admin.
// router.post(
//   "/",
//   protect,
//   createSchool
// );

// // GET ALL SCHOOLS
// router.get(
//   "/",
//   protect,
//   getAllSchools
// );

// // GET SINGLE SCHOOL
// router.get(
//   "/:id",
//   protect,
//   getSchoolById
// );

// // UPDATE SCHOOL
// router.put(
//   "/:id",
//   protect,
//   updateSchool
// );

// // DELETE / DEACTIVATE SCHOOL
// router.delete(
//   "/:id",
//   protect,
//   deleteSchool
// );
// // =====================================================
// // ACTIVATE SCHOOL
// // =====================================================

// router.patch(
//   "/:id/activate",
//   protect,
//   activateSchool
// );

// module.exports = router;