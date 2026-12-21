const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { validate, validateParams } = require("../validators/validationHelpers");
const {
  createSubjectSchema,
  updateSubjectSchema,
} = require("../validators/coreValidators");

const {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
  activateSubject,
  deactivateSubject,
} = require("../controllers/subjectController");

const router = express.Router();

const EVERYONE = ["super_admin", "admin", "teacher", "student"];
const ADMINS = ["super_admin", "admin"];

router.get("/", protect, authorize(...EVERYONE), getSubjects);
router.get("/:id", protect, authorize(...EVERYONE), validateParams("id"), getSubjectById);

router.post("/", protect, authorize(...ADMINS), validate(createSubjectSchema), createSubject);
router.put("/:id", protect, authorize(...ADMINS), validateParams("id"), validate(updateSubjectSchema), updateSubject);
router.delete("/:id", protect, authorize(...ADMINS), validateParams("id"), deleteSubject);
router.patch("/:id/activate", protect, authorize(...ADMINS), validateParams("id"), activateSubject);
router.patch("/:id/deactivate", protect, authorize(...ADMINS), validateParams("id"), deactivateSubject);

module.exports = router;


// const express = require("express");

// const router = express.Router();

// const {
//   createSubject,
//   getSubjects,
//   getSubjectById,
//   updateSubject,
//   deleteSubject,
//   activateSubject,
//   deactivateSubject,
// } = require("../controllers/subjectController");

// // const { protect } = require("../middleware/authMiddleware");
// const protect =require("../middleware/authMiddleware");
// // const authorize = require("../middleware/authorize");
// const authorize = require("../middleware/roleMiddleware");


// // =========================
// // SUBJECT ROUTES
// // =========================

// // Get all subjects
// router.get(
//   "/",
//   protect,
//   authorize("super_admin", "admin", "teacher", "student"),
//   getSubjects
// );

// // Get subject by ID
// router.get(
//   "/:id",
//   protect,
//   authorize("super_admin", "admin", "teacher", "student"),
//   getSubjectById
// );

// // Create subject
// router.post(
//   "/",
//   protect,
//   authorize("super_admin", "admin"),
//   createSubject
// );

// // Update subject
// router.put(
//   "/:id",
//   protect,
//   authorize("super_admin", "admin"),
//   updateSubject
// );

// // Soft delete subject
// router.delete(
//   "/:id",
//   protect,
//   authorize("super_admin", "admin"),
//   deleteSubject
// );

// // Activate subject
// router.patch(
//   "/:id/activate",
//   protect,
//   authorize("super_admin", "admin"),
//   activateSubject
// );

// // Deactivate subject
// router.patch(
//   "/:id/deactivate",
//   protect,
//   authorize("super_admin", "admin"),
//   deactivateSubject
// );

// module.exports = router;