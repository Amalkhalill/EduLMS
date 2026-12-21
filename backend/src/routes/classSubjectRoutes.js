const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { validate, validateParams } = require("../validators/validationHelpers");
const {
  createClassSubjectSchema,
  teacherIdSchema,
} = require("../validators/coreValidators");

const {
  createClassSubject,
  getClassSubjects,
  getClassSubjectById,
  changeTeacher,
  removeTeacher,
  activateClassSubject,
} = require("../controllers/classSubjectController");

const router = express.Router();

const EVERYONE = ["super_admin", "admin", "teacher", "student"];
const ADMINS = ["super_admin", "admin"];

router.get("/", protect, authorize(...EVERYONE), getClassSubjects);
router.get("/:id", protect, authorize(...EVERYONE), validateParams("id"), getClassSubjectById);

router.post("/", protect, authorize(...ADMINS), validate(createClassSubjectSchema), createClassSubject);
router.patch("/:id/teacher", protect, authorize(...ADMINS), validateParams("id"), validate(teacherIdSchema), changeTeacher);
router.patch("/:id/remove-teacher", protect, authorize(...ADMINS), validateParams("id"), removeTeacher);
router.patch("/:id/activate", protect, authorize(...ADMINS), validateParams("id"), activateClassSubject);

module.exports = router;




// const express = require("express");

// const router = express.Router();

// const {
//   createClassSubject,
//   getClassSubjects,
//   getClassSubjectById,
//   changeTeacher,
//   removeTeacher,
//   activateClassSubject,
// } = require("../controllers/classSubjectController");

// const protect =require("../middleware/authMiddleware");
// const authorize = require("../middleware/roleMiddleware");

// // =====================================================
// // GET ALL CLASS SUBJECTS
// // =====================================================

// router.get(
//   "/",
//   protect,
//   authorize("super_admin", "admin", "teacher", "student"),
//   getClassSubjects
// );

// // =====================================================
// // GET CLASS SUBJECT BY ID
// // =====================================================

// router.get(
//   "/:id",
//   protect,
//   authorize("super_admin", "admin", "teacher", "student"),
//   getClassSubjectById
// );

// // =====================================================
// // ASSIGN SUBJECT + TEACHER TO CLASS
// // =====================================================

// router.post(
//   "/",
//   protect,
//   authorize("super_admin", "admin"),
//   createClassSubject
// );

// // =====================================================
// // CHANGE TEACHER
// // =====================================================

// router.patch(
//   "/:id/teacher",
//   protect,
//   authorize("super_admin", "admin"),
//   changeTeacher
// );

// // =====================================================
// // REMOVE TEACHER / DEACTIVATE
// // =====================================================

// router.patch(
//   "/:id/remove-teacher",
//   protect,
//   authorize("super_admin", "admin"),
//   removeTeacher
// );

// // =====================================================
// // ACTIVATE CLASS SUBJECT
// // =====================================================

// router.patch(
//   "/:id/activate",
//   protect,
//   authorize("super_admin", "admin"),
//   activateClassSubject
// );

// module.exports = router;