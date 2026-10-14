const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createSchool,
  getAllSchools,
  getSchoolById,
  updateSchool,
  deleteSchool,
   activateSchool,
} = require("../controllers/schoolController");

const router = express.Router();

// =====================================================
// SCHOOL CRUD
// =====================================================

// CREATE SCHOOL
// Only authenticated user can reach controller.
// Service checks that user is super_admin.
router.post(
  "/",
  protect,
  createSchool
);

// GET ALL SCHOOLS
router.get(
  "/",
  protect,
  getAllSchools
);

// GET SINGLE SCHOOL
router.get(
  "/:id",
  protect,
  getSchoolById
);

// UPDATE SCHOOL
router.put(
  "/:id",
  protect,
  updateSchool
);

// DELETE / DEACTIVATE SCHOOL
router.delete(
  "/:id",
  protect,
  deleteSchool
);
// =====================================================
// ACTIVATE SCHOOL
// =====================================================

router.patch(
  "/:id/activate",
  protect,
  activateSchool
);

module.exports = router;