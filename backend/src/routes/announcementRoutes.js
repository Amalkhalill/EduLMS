const express = require("express");

const {
  createAnnouncement,
  getAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  updateAnnouncementStatus,
} = require("../controllers/announcementController");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

// =====================================================
// AUTHENTICATION + AUTHORIZATION
// =====================================================

router.use(protect);
router.use(
  authorize("super_admin", "admin", "teacher")
);

// =====================================================
// CREATE ANNOUNCEMENT
// =====================================================

router.post(
  "/",
  createAnnouncement
);

// =====================================================
// GET ALL ANNOUNCEMENTS
// =====================================================

router.get(
  "/",
  getAnnouncements
);

// =====================================================
// GET SINGLE ANNOUNCEMENT
// =====================================================

router.get(
  "/:id",
  getAnnouncementById
);

// =====================================================
// UPDATE ANNOUNCEMENT
// =====================================================

router.put(
  "/:id",
  updateAnnouncement
);

// =====================================================
// DELETE ANNOUNCEMENT
// =====================================================

router.delete(
  "/:id",
  deleteAnnouncement
);

// =====================================================
// UPDATE ANNOUNCEMENT STATUS
// =====================================================

router.patch(
  "/:id/status",
  updateAnnouncementStatus
);

module.exports = router;