const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { validate, validateParams } = require("../validators/validationHelpers");
const {
  enrollStudentSchema,
  bulkEnrollSchema,
} = require("../validators/coreValidators");

const {
  enrollStudent,
  removeStudentSubject,
  getStudentSubjects,
  enrollClassBulk,
} = require("../controllers/studentSubjectController");

const router = express.Router();

const STAFF = ["super_admin", "admin", "teacher"];
const EVERYONE = [...STAFF, "student"];

router.post("/", protect, authorize(...STAFF), validate(enrollStudentSchema), enrollStudent);
router.post("/bulk", protect, authorize(...STAFF), validate(bulkEnrollSchema), enrollClassBulk);

// The service applies the detailed permissions.
router.get("/student/:studentId", protect, authorize(...EVERYONE), validateParams("studentId"), getStudentSubjects);

router.delete(
  "/:studentId/:classSubjectId",
  protect,
  authorize(...STAFF),
  validateParams("studentId", "classSubjectId"),
  removeStudentSubject
);

module.exports = router;


// const express = require("express");

// const router = express.Router();

// // const protect = require("../middlewares/protect");
// const protect =require("../middleware/authMiddleware")
// // const authorize = require("../middlewares/authorize");
// const authorize = require("../middleware/roleMiddleware")

// const {
//   enrollStudent,
//   removeStudentSubject,
//   getStudentSubjects,
//   enrollClassBulk,
// } = require("../controllers/studentSubjectController");

// // =====================================================
// // ENROLL STUDENT IN SUBJECT
// // =====================================================
// // Admin + Teacher can enroll
// // Super Admin can enroll globally

// router.post(
//   "/",
//   protect,
//   authorize("super_admin", "admin", "teacher"),
//   enrollStudent
// );

// router.post(
//   "/bulk",
//   protect,
//   authorize("super_admin", "admin", "teacher"),
//   enrollClassBulk
// );

// // =====================================================
// // GET STUDENT SUBJECTS
// // =====================================================
// // All authenticated roles can access,
// // service applies detailed resource permissions.

// router.get(
//   "/student/:studentId",
//   protect,
//   authorize("super_admin", "admin", "teacher", "student"),
//   getStudentSubjects
// );

// // =====================================================
// // REMOVE STUDENT FROM SUBJECT
// // =====================================================
// // Admin + Teacher + Super Admin

// router.delete(
//   "/:studentId/:classSubjectId",
//   protect,
//   authorize("super_admin", "admin", "teacher"),
//   removeStudentSubject
// );

// module.exports = router;