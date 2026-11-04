
const {
  Notification,
  User,
} = require("../models");

const AppError = require("../utils/AppError");

// =====================================================
// GET MY NOTIFICATIONS
// =====================================================

const getMyNotificationsService = async (
  currentUser
) => {
  const notifications =
    await Notification.findAll({
      where: {
        userId: currentUser.id,
      },

      include: [
        {
          model: User,
          as: "user",
          attributes: [
            "id",
            "firstName",
            "lastName",
          ],
        },
      ],

      order: [["createdAt", "DESC"]],
    });

  return notifications;
};

// =====================================================
// MARK NOTIFICATION AS READ
// =====================================================

const markNotificationAsReadService = async (
  notificationId,
  currentUser
) => {
  const notification =
    await Notification.findByPk(
      notificationId
    );

  if (!notification) {
    throw new AppError(
      "Notification not found",
      404
    );
  }

  // User can only update their own notification
  if (
    notification.userId !==
    currentUser.id
  ) {
    throw new AppError(
      "You do not have access to this notification",
      403
    );
  }

  notification.isRead = true;

  await notification.save();

  return notification;
};

// =====================================================
// GET UNREAD NOTIFICATIONS COUNT
// =====================================================

const getUnreadNotificationsCountService =
  async (currentUser) => {
    const unreadCount =
      await Notification.count({
        where: {
          userId: currentUser.id,
          isRead: false,
        },
      });

    return unreadCount;
  };

module.exports = {
  getMyNotificationsService,
  markNotificationAsReadService,
  getUnreadNotificationsCountService,
};
