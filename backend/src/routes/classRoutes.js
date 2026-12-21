const express = require("express");

const protect = require("../middleware/authMiddleware");
const { validate, validateParams } = require("../validators/validationHelpers");
const {
  createClassSchema,
  updateClassSchema,
  teacherIdSchema,
} = require("../validators/coreValidators");

const {
  createClass,
  getClasses,
  getClassById,
  updateClass,
  assignTeacher,
  removeTeacher,
  deactivateClass,
  activateClass,
} = require("../controllers/classController");

const router = express.Router();

router.get("/", protect, getClasses);
router.post("/", protect, validate(createClassSchema), createClass);

router.get("/:id", protect, validateParams("id"), getClassById);
router.put("/:id", protect, validateParams("id"), validate(updateClassSchema), updateClass);

router.patch("/:id/teacher", protect, validateParams("id"), validate(teacherIdSchema), assignTeacher);
router.delete("/:id/teacher", protect, validateParams("id"), removeTeacher);

router.patch("/:id/deactivate", protect, validateParams("id"), deactivateClass);
router.patch("/:id/activate", protect, validateParams("id"), activateClass);

module.exports = router;



// const express = require("express");

// const protect = require("../middleware/authMiddleware");

// const {
//   createClass,
//   getClasses,
//   getClassById,
//   updateClass,
//   assignTeacher,
//   removeTeacher,
//   deactivateClass,
//   activateClass,
// } = require("../controllers/classController");

// const router = express.Router();

// // GET ALL CLASSES
// router.get(
//   "/",
//   protect,
//   getClasses
// );

// // CREATE CLASS
// router.post(
//   "/",
//   protect,
//   createClass
// );

// // GET ONE CLASS
// router.get(
//   "/:id",
//   protect,
//   getClassById
// );

// // UPDATE CLASS
// router.put(
//   "/:id",
//   protect,
//   updateClass
// );

// // ASSIGN TEACHER
// router.patch(
//   "/:id/teacher",
//   protect,
//   assignTeacher
// );

// // REMOVE TEACHER
// router.delete(
//   "/:id/teacher",
//   protect,
//   removeTeacher
// );

// // DEACTIVATE CLASS
// router.patch(
//   "/:id/deactivate",
//   protect,
//   deactivateClass
// );
// // ACTIVATE CLASS
// router.patch(
//   "/:id/activate",
//   protect,
//   activateClass
// );

// module.exports = router;