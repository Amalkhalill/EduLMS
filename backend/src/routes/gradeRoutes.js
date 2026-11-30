const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { validateParams } = require("../validators/validationHelpers");

const {
  getMyGrades,
  getClassSubjectGradebook,
} = require("../controllers/gradeController");

const router = express.Router();

// Student: apne released results ka grade
router.get("/my", protect, authorize("student"), getMyGrades);

// Teacher (apna subject) / Admin (apna school) / Super Admin
router.get(
  "/class-subjects/:classSubjectId",
  protect,
  authorize("super_admin", "admin", "teacher"),
  validateParams("classSubjectId"),
  getClassSubjectGradebook
);

module.exports = router;