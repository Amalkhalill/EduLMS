// const express = require("express");

// const {
//   createSubmission,
//   getMySubmission,
//   getAssignmentSubmissions,
//   gradeSubmission,
// } = require("../controllers/submissionController");

// const protect = require("../middleware/authMiddleware");
// const authorize  = require("../middleware/roleMiddleware");
//  const { uploadSubmission } = require("../config/multer");
// const router = express.Router();

// router.post(
//   "/:assignmentId/submissions",
//   protect,
//   authorize("student"),
//   uploadSubmission.array("files", 5),
//   createSubmission
// );

// router.get(
//   "/:assignmentId/submissions/my",
//   protect,
//   authorize("student"),
//   getMySubmission,
// )
// router.get(
//   "/:assignmentId/submissions",
//   protect,
//   authorize("super_admin", "admin", "teacher"),
//   getAssignmentSubmissions
// );

// router.put(
//   "/:assignmentId/submissions/:submissionId/grade",
//   protect,
//   authorize("super_admin", "admin", "teacher"),
//   gradeSubmission
// );
// module.exports = router;