
const { Op } = require("sequelize");

const {
  Announcement,
  User,
  Class,
  School,
  Notification,
} = require("../models");

const AppError = require("../utils/AppError");

const {
  createAnnouncementNotification,
} = require("./notification/notificationFactory");

const { getIO } = require("../config/socket");

// =====================================================
// CREATE ANNOUNCEMENT
// =====================================================

const createAnnouncementService = async ({
  data,
  user,
}) => {
  const {
    title,
    message,
    audience,
    schoolId,
    classId,
    targetUserId,
    priority,
    status,
    publishAt,
  } = data;

  // ===================================================
  // DETERMINE TARGET SCHOOL
  // ===================================================

  let targetSchoolId = null;

  // SUPER ADMIN
  if (user.role === "super_admin") {
    // null = all schools
    // UUID = specific school
    targetSchoolId = schoolId || null;

    // If a specific school was selected,
    // verify that school exists.
    if (targetSchoolId) {
      const school = await School.findByPk(
        targetSchoolId
      );

      if (!school) {
        throw new AppError(
          "Selected school not found.",
          404,
          "SCHOOL_NOT_FOUND"
        );
      }
    }
  }

  // ADMIN / TEACHER
  else {
    targetSchoolId = user.schoolId;

    if (!targetSchoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        403,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    // They cannot target another school.
    if (
      schoolId &&
      schoolId !== user.schoolId
    ) {
      throw new AppError(
        "You can only create announcements for your school.",
        403,
        "INVALID_SCHOOL"
      );
    }
  }

  // ===================================================
  // BASIC VALIDATION
  // ===================================================

  if (
    audience === "CLASS" &&
    !classId
  ) {
    throw new AppError(
      "Class is required when audience is CLASS.",
      400,
      "CLASS_REQUIRED"
    );
  }

  if (
    audience !== "CLASS" &&
    classId
  ) {
    throw new AppError(
      "Class should only be selected when audience is CLASS.",
      400,
      "INVALID_CLASS_SELECTION"
    );
  }

  // ===================================================
  // INDIVIDUAL VALIDATION
  // ===================================================

  if (
    audience === "INDIVIDUAL" &&
    !targetUserId
  ) {
    throw new AppError(
      "User is required when audience is INDIVIDUAL.",
      400,
      "USER_REQUIRED"
    );
  }

  if (
    audience !== "INDIVIDUAL" &&
    targetUserId
  ) {
    throw new AppError(
      "User should only be selected when audience is INDIVIDUAL.",
      400,
      "INVALID_USER_SELECTION"
    );
  }

  // ===================================================
  // VERIFY INDIVIDUAL TARGET USER
  // ===================================================

  if (audience === "INDIVIDUAL") {
    const targetUserWhere = {
      id: targetUserId,
      isActive: true,
    };

    // If a specific school is targeted,
    // individual user must belong to that school.
    if (targetSchoolId) {
      targetUserWhere.schoolId =
        targetSchoolId;
    }

    const targetUser =
      await User.findOne({
        where: targetUserWhere,
        attributes: ["id", "role", "schoolId"],
      });

    if (!targetUser) {
      throw new AppError(
        "Selected user does not belong to the selected school or is inactive.",
        403,
        "INVALID_TARGET_USER"
      );
    }
  }

  // ===================================================
  // CLASS VALIDATION
  // ===================================================

  if (audience === "CLASS") {
    const classWhere = {
      id: classId,
    };

    // A class must belong to the selected school.
    if (targetSchoolId) {
      classWhere.schoolId =
        targetSchoolId;
    }

    const classRecord =
      await Class.findOne({
        where: classWhere,
      });

    if (!classRecord) {
      throw new AppError(
        "Selected class does not belong to the selected school.",
        403,
        "INVALID_CLASS"
      );
    }
  }

  // ===================================================
  // CREATE ANNOUNCEMENT
  // ===================================================

  const announcement =
    await Announcement.create({
      schoolId: targetSchoolId,

      title,
      message,
      audience,

      classId:
        audience === "CLASS"
          ? classId
          : null,

      targetUserId:
        audience === "INDIVIDUAL"
          ? targetUserId
          : null,

      priority,
      status,

      publishAt:
        status === "SCHEDULED"
          ? publishAt
          : null,

      createdBy: user.id,
    });

  // ===================================================
  // DRAFT / SCHEDULED
  // ===================================================

  if (
    status === "DRAFT" ||
    status === "SCHEDULED"
  ) {
    return announcement;
  }

  // ===================================================
  // PUBLISHED → FIND RECIPIENTS
  // ===================================================

  const recipientWhere = {
    isActive: true,
  };

  // ===================================================
  // SCHOOL FILTER
  // ===================================================

  // targetSchoolId = null
  // means ALL SCHOOLS.

  if (targetSchoolId) {
    recipientWhere.schoolId =
      targetSchoolId;
  }

  // ===================================================
  // AUDIENCE FILTER
  // ===================================================

  // EVERYONE
  // Admin + Teacher + Student
  if (audience === "EVERYONE") {
    recipientWhere.role = {
      [Op.in]: [
        "admin",
        "teacher",
        "student",
      ],
    };
  }

  // ADMIN
  if (audience === "ADMIN") {
    recipientWhere.role = "admin";
  }

  // TEACHERS
  if (audience === "TEACHERS") {
    recipientWhere.role = "teacher";
  }

  // STUDENTS
  if (audience === "STUDENTS") {
    recipientWhere.role = "student";
  }

  // CLASS
  if (audience === "CLASS") {
    recipientWhere.role = "student";
    recipientWhere.classId = classId;
  }

  // INDIVIDUAL
  if (audience === "INDIVIDUAL") {
    recipientWhere.id = targetUserId;
  }

  // ===================================================
  // FIND RECIPIENTS
  // ===================================================

  const recipients =
    await User.findAll({
      where: recipientWhere,
      attributes: ["id"],
    });

  console.log("ANNOUNCEMENT RECIPIENTS:", recipients.length);
  // ===================================================
  // NO RECIPIENTS
  // ===================================================

  if (recipients.length === 0) {
    return announcement;
  }

  // ===================================================
  // CREATE NOTIFICATION OBJECTS
  // ===================================================

  const notifications =
    recipients.map(
      (recipient) =>
        createAnnouncementNotification({
          userId: recipient.id,
          announcementId:
            announcement.id,
          title:
            announcement.title,
        })
    );

  // ===================================================
  // SAVE NOTIFICATIONS
  // ===================================================

  const createdNotifications =
    await Notification.bulkCreate(
      notifications
    );

  // ===================================================
  // REAL-TIME SOCKET NOTIFICATIONS
  // ===================================================

  const io = getIO();

  createdNotifications.forEach(
    (notification) => {
      io
        .to(
          `user:${notification.userId}`
        )
        .emit(
          "notification:new",
          notification
        );
    }
  );

  return announcement;
};

// =====================================================
// GET ALL ANNOUNCEMENTS
// =====================================================

const getAnnouncementsService = async (user) => {
  const where = {};

  // SUPER ADMIN
  // Can see announcements from all schools
  if (user.role === "super_admin") {
    // No school filter
  }

  // ADMIN / TEACHER
  // Can only see announcements of their own school
  else {
    if (!user.schoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        403,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    where.schoolId = user.schoolId;
  }

  const announcements = await Announcement.findAll({
    where,
    include: [
      {
        model: School,
        as: "school",
        attributes: ["id", "name"],
      },
      {
        model: User,
        as: "creator",
        attributes: ["id", "firstName", "lastName"],
      },
      {
        model: Class,
        as: "class",
        attributes: ["id", "name"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return announcements;
};

// =====================================================
// GET SINGLE ANNOUNCEMENT
// =====================================================

const getAnnouncementByIdService = async ({
  announcementId,
  user,
}) => {
  const where = {
    id: announcementId,
  };

  // ADMIN / TEACHER → only own school
  if (user.role !== "super_admin") {
    if (!user.schoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        403,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    where.schoolId = user.schoolId;
  }

  const announcement = await Announcement.findOne({
    where,
    include: [
      {
        model: School,
        as: "school",
        attributes: ["id", "name"],
      },
      {
        model: User,
        as: "creator",
        attributes: ["id", "firstName", "lastName"],
      },
      {
        model: Class,
        as: "class",
        attributes: ["id", "name"],
      },
    ],
  });

  if (!announcement) {
    throw new AppError(
      "Announcement not found.",
      404,
      "ANNOUNCEMENT_NOT_FOUND"
    );
  }

  return announcement;
};


// =====================================================
// UPDATE ANNOUNCEMENT
// =====================================================

const updateAnnouncementService = async ({
  announcementId,
  data,
  user,
}) => {
  const where = {
    id: announcementId,
  };

  // ADMIN / TEACHER → only own school
  if (user.role !== "super_admin") {
    if (!user.schoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        403,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    where.schoolId = user.schoolId;
  }

  const announcement = await Announcement.findOne({
    where,
  });

  if (!announcement) {
    throw new AppError(
      "Announcement not found.",
      404,
      "ANNOUNCEMENT_NOT_FOUND"
    );
  }

  if (announcement.status === "PUBLISHED") {
    throw new AppError(
      "Published announcements cannot be edited.",
      400,
      "PUBLISHED_ANNOUNCEMENT_CANNOT_BE_EDITED"
    );
  }

  // ---------------------------------------------------
  // Only update allowed fields
  // ---------------------------------------------------

  const allowedFields = [
    "title",
    "message",
    "audience",
    "schoolId",
    "classId",
    "targetUserId",
    "priority",
    "publishAt",
  ];

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) {
      announcement[field] = data[field];
    }
  });

  // ---------------------------------------------------
  // ADMIN / TEACHER cannot change school
  // ---------------------------------------------------

  if (user.role !== "super_admin") {
    announcement.schoolId = user.schoolId;
  }

  await announcement.save();

  return announcement;
};


// =====================================================
// DELETE ANNOUNCEMENT
// =====================================================

const deleteAnnouncementService = async ({
  announcementId,
  user,
}) => {
  const where = {
    id: announcementId,
  };

  // ADMIN / TEACHER → only own school
  if (user.role !== "super_admin") {
    if (!user.schoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        403,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    where.schoolId = user.schoolId;
  }

  const announcement = await Announcement.findOne({
    where,
  });

  if (!announcement) {
    throw new AppError(
      "Announcement not found.",
      404,
      "ANNOUNCEMENT_NOT_FOUND"
    );
  }

  await announcement.destroy();

  return announcement;
};


// =====================================================
// UPDATE ANNOUNCEMENT STATUS
// =====================================================

const updateAnnouncementStatusService = async ({
  announcementId,
  status,
  user,
}) => {
  const where = {
    id: announcementId,
  };

  // ===================================================
  // SCHOOL ACCESS
  // ===================================================

  if (user.role !== "super_admin") {
    if (!user.schoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        403,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    where.schoolId = user.schoolId;
  }

  // ===================================================
  // FIND ANNOUNCEMENT
  // ===================================================

  const announcement = await Announcement.findOne({
    where,
  });

  if (!announcement) {
    throw new AppError(
      "Announcement not found.",
      404,
      "ANNOUNCEMENT_NOT_FOUND"
    );
  }

  // ===================================================
  // STATUS TRANSITIONS
  // ===================================================

  const allowedTransitions = {
    DRAFT: ["PUBLISHED", "SCHEDULED"],
    SCHEDULED: ["PUBLISHED", "ARCHIVED"],
    PUBLISHED: ["ARCHIVED"],
    ARCHIVED: [],
  };

  const currentStatus = announcement.status;

  if (
    !allowedTransitions[currentStatus].includes(status)
  ) {
    throw new AppError(
      `Announcement cannot be changed from ${currentStatus} to ${status}.`,
      400,
      "INVALID_STATUS_TRANSITION"
    );
  }

  // ===================================================
  // SAVE STATUS
  // ===================================================

  announcement.status = status;

  await announcement.save();

  // ===================================================
  // ONLY PUBLISH NEEDS NOTIFICATIONS
  // ===================================================

  if (status !== "PUBLISHED") {
    return announcement;
  }

  // ===================================================
  // FIND RECIPIENTS
  // ===================================================

  const recipientWhere = {
    isActive: true,
  };

  // ---------------------------------------------------
  // SCHOOL FILTER
  // ---------------------------------------------------

  if (announcement.schoolId) {
    recipientWhere.schoolId =
      announcement.schoolId;
  }

  // ---------------------------------------------------
  // AUDIENCE FILTER
  // ---------------------------------------------------

  if (announcement.audience === "EVERYONE") {
    recipientWhere.role = {
      [Op.in]: [
        "admin",
        "teacher",
        "student",
      ],
    };
  }

  if (announcement.audience === "ADMIN") {
    recipientWhere.role = "admin";
  }

  if (announcement.audience === "TEACHERS") {
    recipientWhere.role = "teacher";
  }

  if (announcement.audience === "STUDENTS") {
    recipientWhere.role = "student";
  }

  if (announcement.audience === "CLASS") {
    recipientWhere.role = "student";
    recipientWhere.classId =
      announcement.classId;
  }

  if (announcement.audience === "INDIVIDUAL") {
    recipientWhere.id =
      announcement.targetUserId;
  }

  // ===================================================
  // GET RECIPIENTS
  // ===================================================

  const recipients = await User.findAll({
    where: recipientWhere,
    attributes: ["id"],
  });

  console.log(
    "ANNOUNCEMENT RECIPIENTS:",
    recipients.length
  );

  // ===================================================
  // NO RECIPIENTS
  // ===================================================

  if (recipients.length === 0) {
    return announcement;
  }

  // ===================================================
  // CREATE NOTIFICATIONS
  // ===================================================

  const notifications = recipients.map(
    (recipient) =>
      createAnnouncementNotification({
        userId: recipient.id,
        announcementId: announcement.id,
        title: announcement.title,
      })
  );

  // ===================================================
  // SAVE NOTIFICATIONS
  // ===================================================

  const createdNotifications =
    await Notification.bulkCreate(
      notifications
    );

  // ===================================================
  // REAL-TIME SOCKET NOTIFICATIONS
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

  return announcement;
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createAnnouncementService,
  getAnnouncementsService,
  getAnnouncementByIdService,
  updateAnnouncementService,
  deleteAnnouncementService,
  updateAnnouncementStatusService,
};

