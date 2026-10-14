const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getMyNotifications,
    markNotificationAsRead,
    getUnreadNotificationsCount,

} = require("../controllers/notificationController");

// GET MY NOTIFICATIONS
router.get(
    "/",
    protect,
    getMyNotifications
);
// MARK NOTIFICATION AS READ
router.patch(
    "/:id/read",
    protect,
    markNotificationAsRead
);
// GET UNREAD NOTIFICATIONS COUNT
router.get(
    "/unread-count",
    protect,
    getUnreadNotificationsCount
);

module.exports = router;