const express = require("express");

const protect = require("../middleware/authMiddleware");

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

// GET ALL CLASSES
router.get(
  "/",
  protect,
  getClasses
);

// CREATE CLASS
router.post(
  "/",
  protect,
  createClass
);

// GET ONE CLASS
router.get(
  "/:id",
  protect,
  getClassById
);

// UPDATE CLASS
router.put(
  "/:id",
  protect,
  updateClass
);

// ASSIGN TEACHER
router.patch(
  "/:id/teacher",
  protect,
  assignTeacher
);

// REMOVE TEACHER
router.delete(
  "/:id/teacher",
  protect,
  removeTeacher
);

// DEACTIVATE CLASS
router.patch(
  "/:id/deactivate",
  protect,
  deactivateClass
);
// ACTIVATE CLASS
router.patch(
  "/:id/activate",
  protect,
  activateClass
);

module.exports = router;