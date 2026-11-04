// const express = require("express");

// const router = express.Router();

// const protect = require("../middleware/authMiddleware");
// const authorize = require("../middleware/roleMiddleware");
// const { upload } = require("../config/multer");
// const {
//   createAssignment,
//   getAssignments,
//   getAssignmentById,
//   updateAssignment,
//   closeAssignment,
// } = require("../controllers/assignmentController");

// // =====================================================
// // GET ALL ASSIGNMENTS
// // =====================================================

// router.get(
//   "/",
//   protect,
//   getAssignments
// );

// // =====================================================
// // GET ASSIGNMENT BY ID
// // =====================================================

// router.get(
//   "/:id",
//   protect,
//   getAssignmentById
// );

// // =====================================================
// // CREATE ASSIGNMENT
// // Super Admin, Admin, Teacher
// // =====================================================

// router.post(
//   "/",
//   protect,
//   authorize("super_admin", "admin", "teacher"),
//   upload.array("files", 5),
//   createAssignment
// );

// // =====================================================
// // UPDATE ASSIGNMENT
// // Super Admin, Admin, Teacher
// // =====================================================

// router.patch(
//   "/:id",
//   protect,
//   authorize("super_admin", "admin", "teacher"),
//   updateAssignment
// );

// // =====================================================
// // CLOSE ASSIGNMENT
// // Super Admin, Admin, Teacher
// // =====================================================

// router.patch(
//   "/:id/close",
//   protect,
//   authorize("super_admin", "admin", "teacher"),
//   closeAssignment
// );

// module.exports = router;