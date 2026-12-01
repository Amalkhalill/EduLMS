const express = require("express");

const protect = require("../middleware/authMiddleware");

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

// =====================================================
// GET ALL USERS
// =====================================================

// Role-based access is handled inside getUsersService.
router.get(
  "/",
  protect,
  getUsers
);

// =====================================================
// CREATE USER
// =====================================================

router.post(
  "/",
  protect,
  createUser
);
// =====================================================
// GET ONE USER
// =====================================================

router.get(
  "/:id",
  protect,
  getUserById
);
// =====================================================
// Update USER
// =====================================================

router.put("/:id", protect, updateUser);
// =====================================================
// Deactivate USER 
// =====================================================

router.patch(
  "/:id/deactivate",
  protect,
  deactivateUser
);


// =====================================================
// ACTIVATE USER
// =====================================================

router.patch(
  "/:id/activate",
  protect,
  activateUser
);

router.delete("/:id", protect, deleteUser);


router.get("/:id/teaching-assignments", protect, getTeachingAssignments);

router.post("/:id/reassign-assignments", protect, reassignTeacherAssignments);

router.post("/:id/resend-verification", protect, resendVerification);

module.exports = router;