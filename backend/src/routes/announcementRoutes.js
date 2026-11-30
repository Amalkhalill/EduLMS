const express = require("express");

const {
  createAnnouncement,
  getAnnouncements,
  getInbox,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  updateAnnouncementStatus,
} = require("../controllers/announcementController");

const {
  listTargetSchools,
  listTargetClasses,
  listTargetSubjects,
  searchTargetUsers,
} = require("../controllers/announcementTargetController");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

// =====================================================
// RECEIVED (sab roles, student bhi)
// =====================================================

router.get("/inbox", getInbox);

// =====================================================
// BHEJNE WALE ROLES (student ke liye 403)
// =====================================================

router.use(authorize("super_admin", "admin", "teacher"));

// Form ke selectors (role ke hisab se server filter karta hai)
router.get(
  "/targets/schools",
  authorize("super_admin"),
  listTargetSchools
);
router.get("/targets/classes", listTargetClasses);
router.get("/targets/subjects", listTargetSubjects);
router.get("/targets/users", searchTargetUsers);

router.post("/", createAnnouncement);
router.get("/", getAnnouncements);

router.get("/:id", getAnnouncementById);
router.put("/:id", updateAnnouncement);
router.delete("/:id", deleteAnnouncement);
router.patch("/:id/status", updateAnnouncementStatus);

module.exports = router;



// const express = require("express");

// const {
//   createAnnouncement,
//   getAnnouncements,
//   getAnnouncementById,
//   updateAnnouncement,
//   deleteAnnouncement,
//   updateAnnouncementStatus,
// } = require("../controllers/announcementController");

// const protect = require("../middleware/authMiddleware");
// const authorize = require("../middleware/roleMiddleware");

// const router = express.Router();

// // =====================================================
// // AUTHENTICATION + AUTHORIZATION
// // =====================================================

// router.use(protect);
// router.use(
//   authorize("super_admin", "admin", "teacher")
// );

// // =====================================================
// // CREATE ANNOUNCEMENT
// // =====================================================

// router.post(
//   "/",
//   createAnnouncement
// );

// // =====================================================
// // GET ALL ANNOUNCEMENTS
// // =====================================================

// router.get(
//   "/",
//   getAnnouncements
// );

// // =====================================================
// // GET SINGLE ANNOUNCEMENT
// // =====================================================

// router.get(
//   "/:id",
//   getAnnouncementById
// );

// // =====================================================
// // UPDATE ANNOUNCEMENT
// // =====================================================

// router.put(
//   "/:id",
//   updateAnnouncement
// );

// // =====================================================
// // DELETE ANNOUNCEMENT
// // =====================================================

// router.delete(
//   "/:id",
//   deleteAnnouncement
// );

// // =====================================================
// // UPDATE ANNOUNCEMENT STATUS
// // =====================================================

// router.patch(
//   "/:id/status",
//   updateAnnouncementStatus
// );

// module.exports = router;