const {
  Notification,
  StudentSubject,
  User,
} = require("../models");

const AppError = require("../utils/AppError");

const {
  createAssignmentPublishedNotification,
} = require("./notification/notificationFactory");

// =====================================================
// SOCKET.IO
// =====================================================

const {
  getIO,
} = require("../config/socket");

// =====================================================
// CREATE ASSIGNMENT PUBLISHED NOTIFICATIONS
// =====================================================

const createAssignmentNotificationsService = async (
  assignment,
  classSubjectId
) => {
  // Find all active students enrolled in this class subject
  const studentSubjects = await StudentSubject.findAll({
    where: {
      classSubjectId,
      status: "active",
    },

    include: [
      {
        model: User,
        as: "student",
        attributes: ["id"],
      },
    ],
  });

  if (studentSubjects.length === 0) {
    return [];
  }

  // ===================================================
  // FACTORY CREATES NOTIFICATION OBJECTS
  // ===================================================

  const notifications = studentSubjects.map(
    (studentSubject) =>
      createAssignmentPublishedNotification({
        userId: studentSubject.student.id,
        assignmentId: assignment.id,
        title: assignment.title,
      })
  );

  // ===================================================
  // SAVE NOTIFICATIONS IN DATABASE
  // ===================================================

  const createdNotifications =
    await Notification.bulkCreate(
      notifications
    );

  // ===================================================
  // SEND REAL-TIME NOTIFICATION
  // ===================================================

  const io = getIO();

  createdNotifications.forEach(
    (notification) => {
      io
        .to(`user:${notification.userId}`)
        .emit(
          "notification:new",
          notification
        );
    }
  );

  return createdNotifications;
};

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
  createAssignmentNotificationsService,
  getMyNotificationsService,
  markNotificationAsReadService,
  getUnreadNotificationsCountService,
};


// const {
//   Notification,
//   StudentSubject,
//   User,
// } = require("../models");

// const AppError = require("../utils/AppError");

// const {
//   createAssignmentPublishedNotification,
// } = require("./notification/notificationFactory");

// // =====================================================
// // CREATE ASSIGNMENT PUBLISHED NOTIFICATIONS
// // =====================================================

// const createAssignmentNotificationsService = async (
//   assignment,
//   classSubjectId
// ) => {
//   // Find all active students enrolled in this class subject
//   const studentSubjects = await StudentSubject.findAll({
//     where: {
//       classSubjectId,
//       status: "active",
//     },

//     include: [
//       {
//         model: User,
//         as: "student",
//         attributes: ["id"],
//       },
//     ],
//   });

//   if (studentSubjects.length === 0) {
//     return [];
//   }

//   // Factory creates the notification object
//   const notifications = studentSubjects.map(
//     (studentSubject) =>
//       createAssignmentPublishedNotification({
//         userId: studentSubject.student.id,
//         assignmentId: assignment.id,
//         title: assignment.title,
//       })
//   );

//   // Save notifications in database
//   const createdNotifications =
//     await Notification.bulkCreate(notifications);

//   return createdNotifications;
// };

// // =====================================================
// // GET MY NOTIFICATIONS
// // =====================================================

// const getMyNotificationsService = async (currentUser) => {
//   const notifications = await Notification.findAll({
//     where: {
//       userId: currentUser.id,
//     },

//     include: [
//       {
//         model: User,
//         as: "user",
//         attributes: [
//           "id",
//           "firstName",
//           "lastName",
//         ],
//       },
//     ],

//     order: [["createdAt", "DESC"]],
//   });

//   return notifications;
// };

// // =====================================================
// // MARK NOTIFICATION AS READ
// // =====================================================

// const markNotificationAsReadService = async (
//   notificationId,
//   currentUser
// ) => {
//   const notification = await Notification.findByPk(
//     notificationId
//   );

//   if (!notification) {
//     throw new AppError(
//       "Notification not found",
//       404
//     );
//   }

//   // User can only update their own notification
//   if (notification.userId !== currentUser.id) {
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

// const getUnreadNotificationsCountService = async (
//   currentUser
// ) => {
//   const unreadCount = await Notification.count({
//     where: {
//       userId: currentUser.id,
//       isRead: false,
//     },
//   });

//   return unreadCount;
// };

// module.exports = {
//   createAssignmentNotificationsService,
//   getMyNotificationsService,
//   markNotificationAsReadService,
//   getUnreadNotificationsCountService,
// };



