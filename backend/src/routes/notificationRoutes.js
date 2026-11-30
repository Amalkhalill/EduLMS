const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationsCount,
} = require("../controllers/notificationController");

// GET MY NOTIFICATIONS
router.get("/", protect, getMyNotifications);

// GET UNREAD NOTIFICATIONS COUNT
router.get("/unread-count", protect, getUnreadNotificationsCount);

// MARK ALL AS READ
router.patch("/read-all", protect, markAllNotificationsAsRead);

// MARK ONE NOTIFICATION AS READ
router.patch("/:id/read", protect, markNotificationAsRead);

module.exports = router;
// const express = require("express");

// const router = express.Router();

// const protect = require("../middleware/authMiddleware");

// const {
//     getMyNotifications,
//     markNotificationAsRead,
//     getUnreadNotificationsCount,

// } = require("../controllers/notificationController");

// // GET MY NOTIFICATIONS
// router.get(
//     "/",
//     protect,
//     getMyNotifications
// );
// // MARK NOTIFICATION AS READ
// router.patch(
//     "/:id/read",
//     protect,
//     markNotificationAsRead
// );
// // GET UNREAD NOTIFICATIONS COUNT
// router.get(
//     "/unread-count",
//     protect,
//     getUnreadNotificationsCount
// );

// module.exports = router;