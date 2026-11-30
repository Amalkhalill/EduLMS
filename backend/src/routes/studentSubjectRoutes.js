const express = require("express");

const router = express.Router();

// const protect = require("../middlewares/protect");
const protect =require("../middleware/authMiddleware")
// const authorize = require("../middlewares/authorize");
const authorize = require("../middleware/roleMiddleware")

const {
  enrollStudent,
  removeStudentSubject,
  getStudentSubjects,
  enrollClassBulk,
} = require("../controllers/studentSubjectController");

// =====================================================
// ENROLL STUDENT IN SUBJECT
// =====================================================
// Admin + Teacher can enroll
// Super Admin can enroll globally

router.post(
  "/",
  protect,
  authorize("super_admin", "admin", "teacher"),
  enrollStudent
);

router.post(
  "/bulk",
  protect,
  authorize("super_admin", "admin", "teacher"),
  enrollClassBulk
);

// =====================================================
// GET STUDENT SUBJECTS
// =====================================================
// All authenticated roles can access,
// service applies detailed resource permissions.

router.get(
  "/student/:studentId",
  protect,
  authorize("super_admin", "admin", "teacher", "student"),
  getStudentSubjects
);

// =====================================================
// REMOVE STUDENT FROM SUBJECT
// =====================================================
// Admin + Teacher + Super Admin

router.delete(
  "/:studentId/:classSubjectId",
  protect,
  authorize("super_admin", "admin", "teacher"),
  removeStudentSubject
);

module.exports = router;