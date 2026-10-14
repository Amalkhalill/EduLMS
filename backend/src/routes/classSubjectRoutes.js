const express = require("express");

const router = express.Router();

const {
  createClassSubject,
  getClassSubjects,
  getClassSubjectById,
  changeTeacher,
  removeTeacher,
  activateClassSubject,
} = require("../controllers/classSubjectController");

const protect =require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

// =====================================================
// GET ALL CLASS SUBJECTS
// =====================================================

router.get(
  "/",
  protect,
  authorize("super_admin", "admin", "teacher", "student"),
  getClassSubjects
);

// =====================================================
// GET CLASS SUBJECT BY ID
// =====================================================

router.get(
  "/:id",
  protect,
  authorize("super_admin", "admin", "teacher", "student"),
  getClassSubjectById
);

// =====================================================
// ASSIGN SUBJECT + TEACHER TO CLASS
// =====================================================

router.post(
  "/",
  protect,
  authorize("super_admin", "admin"),
  createClassSubject
);

// =====================================================
// CHANGE TEACHER
// =====================================================

router.patch(
  "/:id/teacher",
  protect,
  authorize("super_admin", "admin"),
  changeTeacher
);

// =====================================================
// REMOVE TEACHER / DEACTIVATE
// =====================================================

router.patch(
  "/:id/remove-teacher",
  protect,
  authorize("super_admin", "admin"),
  removeTeacher
);

// =====================================================
// ACTIVATE CLASS SUBJECT
// =====================================================

router.patch(
  "/:id/activate",
  protect,
  authorize("super_admin", "admin"),
  activateClassSubject
);

module.exports = router;