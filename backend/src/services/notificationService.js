
const { Notification } = require("../models");

const AppError = require("../utils/AppError");

const DEFAULT_LIMIT = 100;
const MAX_LIMIT = 200;

// =====================================================
// GET MY NOTIFICATIONS
// =====================================================

const getMyNotificationsService = async (
  currentUser,
  query = {}
) => {
  const parsed = Number.parseInt(query.limit, 10);

  const limit =
    Number.isInteger(parsed) && parsed > 0
      ? Math.min(parsed, MAX_LIMIT)
      : DEFAULT_LIMIT;

  const notifications = await Notification.findAll({
    where: {
      userId: currentUser.id,
    },

    order: [["createdAt", "DESC"]],

    limit,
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
  // userId condition query mein hi hai: doosre user ki
  // notification "not found" aati hai, 403 nahi.
  const notification = await Notification.findOne({
    where: {
      id: notificationId,
      userId: currentUser.id,
    },
  });

  if (!notification) {
    throw new AppError(
      "Notification not found.",
      404,
      "NOTIFICATION_NOT_FOUND"
    );
  }

  if (!notification.isRead) {
    notification.isRead = true;

    await notification.save();
  }

  return notification;
};

// =====================================================
// MARK ALL AS READ
// =====================================================

const markAllNotificationsAsReadService = async (
  currentUser
) => {
  const [updatedCount] = await Notification.update(
    { isRead: true },
    {
      where: {
        userId: currentUser.id,
        isRead: false,
      },
    }
  );

  return { updatedCount };
};

// =====================================================
// GET UNREAD NOTIFICATIONS COUNT
// =====================================================

const getUnreadNotificationsCountService =
  async (currentUser) => {
    const unreadCount = await Notification.count({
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
  markAllNotificationsAsReadService,
  getUnreadNotificationsCountService,
};



// const {
//   Notification,
//   User,
// } = require("../models");

// const AppError = require("../utils/AppError");

// // =====================================================
// // GET MY NOTIFICATIONS
// // =====================================================

// const getMyNotificationsService = async (
//   currentUser
// ) => {
//   const notifications =
//     await Notification.findAll({
//       where: {
//         userId: currentUser.id,
//       },

//       include: [
//         {
//           model: User,
//           as: "user",
//           attributes: [
//             "id",
//             "firstName",
//             "lastName",
//           ],
//         },
//       ],

//       order: [["createdAt", "DESC"]],
//     });

//   return notifications;
// };

// // =====================================================
// // MARK NOTIFICATION AS READ
// // =====================================================

// const markNotificationAsReadService = async (
//   notificationId,
//   currentUser
// ) => {
//   const notification =
//     await Notification.findByPk(
//       notificationId
//     );

//   if (!notification) {
//     throw new AppError(
//       "Notification not found",
//       404
//     );
//   }

//   // User can only update their own notification
//   if (
//     notification.userId !==
//     currentUser.id
//   ) {
//     throw new AppError(
//       "You do not have access to this notification",
//       403
//     );
//   }

//   notification.isRead = true;

//   await notification.save();

//   return notification;
// };

// // =====================================================
// // GET UNREAD NOTIFICATIONS COUNT
// // =====================================================

// const getUnreadNotificationsCountService =
//   async (currentUser) => {
//     const unreadCount =
//       await Notification.count({
//         where: {
//           userId: currentUser.id,
//           isRead: false,
//         },
//       });

//     return unreadCount;
//   };

// module.exports = {
//   getMyNotificationsService,
//   markNotificationAsReadService,
//   getUnreadNotificationsCountService,
// };
