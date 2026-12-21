const express = require("express");

const protect = require("../middleware/authMiddleware");
const { validate, validateParams } = require("../validators/validationHelpers");
const {
  createUserSchema,
  updateUserSchema,
  teacherIdSchema,
} = require("../validators/coreValidators");

const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deactivateUser,
  activateUser,
  deleteUser,
  getTeachingAssignments,
  reassignTeacherAssignments,
  resendVerification,
} = require("../controllers/userController");

const router = express.Router();

// Role-based access is handled inside the services.
router.get("/", protect, getUsers);
router.post("/", protect, validate(createUserSchema), createUser);

router.get("/:id", protect, validateParams("id"), getUserById);
router.put("/:id", protect, validateParams("id"), validate(updateUserSchema), updateUser);
router.patch("/:id/deactivate", protect, validateParams("id"), deactivateUser);
router.patch("/:id/activate", protect, validateParams("id"), activateUser);
router.delete("/:id", protect, validateParams("id"), deleteUser);

router.post("/:id/resend-verification", protect, validateParams("id"), resendVerification);
router.get("/:id/teaching-assignments", protect, validateParams("id"), getTeachingAssignments);
router.post(
  "/:id/reassign-assignments",
  protect,
  validateParams("id"),
  validate(teacherIdSchema),
  reassignTeacherAssignments
);

module.exports = router;



// const express = require("express");

// const protect = require("../middleware/authMiddleware");

// const {
//   createUser,
//   getUsers,
//   getUserById,
//   updateUser,
//   deactivateUser,
//    activateUser,
//   deleteUser,
//   getTeachingAssignments,
//   reassignTeacherAssignments,
//   resendVerification,
// } = require("../controllers/userController");

// const router = express.Router();

// // =====================================================
// // GET ALL USERS
// // =====================================================

// // Role-based access is handled inside getUsersService.
// router.get(
//   "/",
//   protect,
//   getUsers
// );

// // =====================================================
// // CREATE USER
// // =====================================================

// router.post(
//   "/",
//   protect,
//   createUser
// );
// // =====================================================
// // GET ONE USER
// // =====================================================

// router.get(
//   "/:id",
//   protect,
//   getUserById
// );
// // =====================================================
// // Update USER
// // =====================================================

// router.put("/:id", protect, updateUser);
// // =====================================================
// // Deactivate USER 
// // =====================================================

// router.patch(
//   "/:id/deactivate",
//   protect,
//   deactivateUser
// );


// // =====================================================
// // ACTIVATE USER
// // =====================================================

// router.patch(
//   "/:id/activate",
//   protect,
//   activateUser
// );

// router.delete("/:id", protect, deleteUser);


// router.get("/:id/teaching-assignments", protect, getTeachingAssignments);

// router.post("/:id/reassign-assignments", protect, reassignTeacherAssignments);

// router.post("/:id/resend-verification", protect, resendVerification);

// module.exports = router;