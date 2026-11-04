const asyncHandler = require("../middleware/asyncHandler");

const {
    getMyNotificationsService,
    markNotificationAsReadService,
    getUnreadNotificationsCountService,
} = require("../services/notificationService");

// =====================================================
// GET MY NOTIFICATIONS
// =====================================================

const getMyNotifications = asyncHandler(async (req, res) => {
    const notifications =
        await getMyNotificationsService(req.user);

    res.status(200).json({
        success: true,
        message: "Notifications fetched successfully",
        data: notifications,
    });
});

const markNotificationAsRead = asyncHandler(
    async (req, res) => {
        const notification =
            await markNotificationAsReadService(
                req.params.id,
                req.user
            );

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            data: notification,
        });
    }
);
// =====================================================
// GET UNREAD NOTIFICATIONS COUNT
// =====================================================

const getUnreadNotificationsCount = asyncHandler(
    async (req, res) => {
        const startTime = Date.now();
        const unreadCount =
            await getUnreadNotificationsCountService(
                req.user
            );
       

        res.status(200).json({
            success: true,
            message: "Unread notifications count fetched successfully",
            data: {
                unreadCount,
            },
        });
    }
);
module.exports = {
    getMyNotifications,
    markNotificationAsRead,
    getUnreadNotificationsCount,
};