
const { Op } = require("sequelize");

const { sequelize } = require("../config/database");
const { getTeacherAccess } = require("../utils/teacherAccess");

const {
  Announcement,
  User,
  Class,
  ClassSubject,
  Subject,
  StudentSubject,
  School,
  Notification,
} = require("../models");

const AppError = require("../utils/AppError");

const {
  createAnnouncementNotification,
} = require("./notification/notificationFactory");

const {
  isUuid,
  getTeacherScope,
  teacherStudentCondition,
} = require("./announcementTargetService");

const { getIO } = require("../config/socket");

// =====================================================
// CONSTANTS
// =====================================================

const AUDIENCES = [
  "EVERYONE",
  "ADMIN",
  "TEACHERS",
  "STUDENTS",
  "CLASS",
  "SUBJECT",
  "INDIVIDUAL",
];

// Sab schools ke liye (schoolId = null) sirf ye allowed hain.
const SCHOOL_WIDE_AUDIENCES = [
  "EVERYONE",
  "ADMIN",
  "TEACHERS",
  "STUDENTS",
];

const ROLE_AUDIENCES = {
  super_admin: AUDIENCES,
  admin: AUDIENCES,
  teacher: ["CLASS", "SUBJECT", "INDIVIDUAL"],
};

const PRIORITIES = ["HIGH", "MEDIUM", "LOW"];
const ALL_STATUSES = ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"];
const CREATE_STATUSES = ["DRAFT", "SCHEDULED", "PUBLISHED"];
const EDITABLE_STATUSES = ["DRAFT", "SCHEDULED"];

const STATUS_TRANSITIONS = {
  DRAFT: ["PUBLISHED", "SCHEDULED"],
  SCHEDULED: ["PUBLISHED", "DRAFT"],
  PUBLISHED: ["ARCHIVED"],
  ARCHIVED: [],
};

const MIN_TITLE_LENGTH = 3;
const MAX_TITLE_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;

const INCLUDE_BASE = [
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
  {
    model: ClassSubject,
    as: "classSubject",
    attributes: ["id"],
    include: [
      {
        model: Subject,
        as: "subject",
        attributes: ["id", "name"],
      },
      {
        model: Class,
        as: "class",
        attributes: ["id", "name"],
      },
    ],
  },
];

const INCLUDE_MANAGE = [
  ...INCLUDE_BASE,
  {
    model: User,
    as: "targetUser",
    attributes: ["id", "firstName", "lastName", "role"],
  },
];

// =====================================================
// SMALL HELPERS
// =====================================================

const badRequest = (message, code) =>
  new AppError(message, 400, code);

const accessDenied = () =>
  new AppError("Access denied.", 403, "ACCESS_DENIED");

const notFound = () =>
  new AppError(
    "Announcement not found.",
    404,
    "ANNOUNCEMENT_NOT_FOUND"
  );

const assertHasSchool = (user) => {
  if (!user.schoolId) {
    throw new AppError(
      "You are not assigned to a school.",
      403,
      "SCHOOL_NOT_ASSIGNED"
    );
  }
};

const normalizeTitle = (value) => {
  if (typeof value !== "string") {
    throw badRequest("Title is required.", "TITLE_REQUIRED");
  }

  const title = value.trim();

  if (
    title.length < MIN_TITLE_LENGTH ||
    title.length > MAX_TITLE_LENGTH
  ) {
    throw badRequest(
      `Title must be between ${MIN_TITLE_LENGTH} and ${MAX_TITLE_LENGTH} characters.`,
      "INVALID_TITLE"
    );
  }

  return title;
};

const normalizeMessage = (value) => {
  if (typeof value !== "string") {
    throw badRequest("Message is required.", "MESSAGE_REQUIRED");
  }

  const message = value.trim();

  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    throw badRequest(
      `Message must be between 1 and ${MAX_MESSAGE_LENGTH} characters.`,
      "INVALID_MESSAGE"
    );
  }

  return message;
};

const parsePublishAt = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw badRequest(
      "Schedule date and time are not valid.",
      "INVALID_PUBLISH_DATE"
    );
  }

  return date;
};

const assertFutureDate = (date) => {
  if (!date) {
    throw badRequest(
      "Choose a date and time to schedule this announcement.",
      "PUBLISH_DATE_REQUIRED"
    );
  }

  if (date.getTime() <= Date.now()) {
    throw badRequest(
      "Scheduled time must be in the future.",
      "PUBLISH_DATE_IN_PAST"
    );
  }
};

// =====================================================
// TARGET SCHOOL
// =====================================================

const resolveTargetSchoolId = async (user, requestedSchoolId) => {
  if (user.role === "super_admin") {
    if (!requestedSchoolId) return null;

    if (!isUuid(requestedSchoolId)) {
      throw badRequest("School ID is not valid.", "INVALID_SCHOOL_ID");
    }

    const school = await School.findByPk(requestedSchoolId, {
      attributes: ["id"],
    });

    if (!school) {
      throw new AppError(
        "Selected school not found.",
        404,
        "SCHOOL_NOT_FOUND"
      );
    }

    return school.id;
  }

  assertHasSchool(user);

  if (requestedSchoolId && requestedSchoolId !== user.schoolId) {
    throw new AppError(
      "You can only create announcements for your school.",
      403,
      "INVALID_SCHOOL"
    );
  }

  return user.schoolId;
};

// =====================================================
// VALIDATE AUDIENCE + TARGETS (role rules yahin hain)
// =====================================================

const validateTargets = async ({
  user,
  schoolId,
  audience,
  classId,
  classSubjectId,
  targetUserId,
}) => {
  if (!AUDIENCES.includes(audience)) {
    throw badRequest("Audience is not valid.", "INVALID_AUDIENCE");
  }

  const allowed = ROLE_AUDIENCES[user.role] || [];

  if (!allowed.includes(audience)) {
    throw new AppError(
      user.role === "teacher"
        ? "Teachers can only announce to their own subject, their own class, or one of their students."
        : "You are not allowed to use this audience.",
      403,
      "AUDIENCE_NOT_ALLOWED"
    );
  }

  // Sab schools: sirf broad audiences.
  if (!schoolId && !SCHOOL_WIDE_AUDIENCES.includes(audience)) {
    throw badRequest(
      "Select a school before choosing a class, subject or individual user.",
      "SCHOOL_REQUIRED"
    );
  }

  if (audience === "CLASS" && !isUuid(classId)) {
    throw badRequest("Select a class.", "CLASS_REQUIRED");
  }

  if (audience === "SUBJECT" && !isUuid(classSubjectId)) {
    throw badRequest("Select a subject.", "SUBJECT_REQUIRED");
  }

  if (audience === "INDIVIDUAL" && !isUuid(targetUserId)) {
    throw badRequest("Select a user.", "USER_REQUIRED");
  }

  const scope =
    user.role === "teacher" ? await getTeacherScope(user) : null;

  // ---------------- CLASS ----------------

  if (audience === "CLASS") {
    if (scope && !scope.classIds.includes(classId)) {
      throw new AppError(
        "You can only announce to a class you are the class teacher of.",
        403,
        "INVALID_CLASS"
      );
    }

    const classRecord = await Class.findOne({
      where: { id: classId, schoolId },
      attributes: ["id"],
    });

    if (!classRecord) {
      throw new AppError(
        "Selected class does not belong to this school.",
        403,
        "INVALID_CLASS"
      );
    }
  }

  // ---------------- SUBJECT ----------------

  if (audience === "SUBJECT") {
    if (scope && !scope.subjectIds.includes(classSubjectId)) {
      throw new AppError(
        "You can only announce to a subject you teach.",
        403,
        "INVALID_SUBJECT"
      );
    }

    const subjectRecord = await ClassSubject.findOne({
      where: { id: classSubjectId, status: "active" },
      attributes: ["id"],
      include: [
        {
          model: Class,
          as: "class",
          attributes: [],
          required: true,
          where: { schoolId },
        },
      ],
    });

    if (!subjectRecord) {
      throw new AppError(
        "Selected subject does not belong to this school.",
        403,
        "INVALID_SUBJECT"
      );
    }
  }

  // ---------------- INDIVIDUAL ----------------

  if (audience === "INDIVIDUAL") {
    if (targetUserId === user.id) {
      throw badRequest(
        "You cannot send an announcement to yourself.",
        "INVALID_TARGET_USER"
      );
    }

    const conditions = [
      { id: targetUserId },
      { schoolId },
      { isActive: true },
      { role: { [Op.in]: ["admin", "teacher", "student"] } },
    ];

    if (scope) {
      conditions.push({ role: "student" });
      conditions.push(teacherStudentCondition(scope));
    }

    const targetUser = await User.findOne({
      where: { [Op.and]: conditions },
      attributes: ["id"],
    });

    if (!targetUser) {
      throw new AppError(
        "Selected user is not available for this announcement.",
        403,
        "INVALID_TARGET_USER"
      );
    }
  }
};

// =====================================================
// MANAGE SCOPE (Sent / Manage list, edit, delete, status)
// =====================================================

const buildManageScope = (user) => {
  if (user.role === "super_admin") {
    return {};
  }

  if (user.role !== "admin" && user.role !== "teacher") {
    throw accessDenied();
  }

  assertHasSchool(user);

  if (user.role === "teacher") {
    return { schoolId: user.schoolId, createdBy: user.id };
  }

  // School admin: apne school ki announcements, lekin Super Admin
  // ki banayi hui nahi (wo sirf Super Admin badal sakta hai).
  return {
    schoolId: user.schoolId,
    createdBy: {
      [Op.in]: sequelize.literal(
        `(SELECT "id" FROM "Users" WHERE "role" <> 'super_admin')`
      ),
    },
  };
};

const buildManageWhere = (user, announcementId) => ({
  [Op.and]: [{ id: announcementId }, buildManageScope(user)],
});

// =====================================================
// INBOX SCOPE (Received list)
// =====================================================

const buildInboxWhere = async (user) => {
  assertHasSchool(user);

  const audienceConditions = [{ audience: "EVERYONE" }];

  if (user.role === "admin") {
    audienceConditions.push({ audience: "ADMIN" });
  }

   if (user.role === "teacher") {
    audienceConditions.push({ audience: "TEACHERS" });

    // Class Teacher ko apni class ki announcements
    const access = await getTeacherAccess(user);

    if (access.homeroomClassIds.length > 0) {
      audienceConditions.push({
        audience: "CLASS",
        classId: { [Op.in]: access.homeroomClassIds },
      });
    }
  }

  if (user.role === "student") {
    audienceConditions.push({ audience: "STUDENTS" });

    if (user.classId) {
      audienceConditions.push({
        audience: "CLASS",
        classId: user.classId,
      });
    }

    const enrolled = await StudentSubject.findAll({
      where: { studentId: user.id, status: "active" },
      attributes: ["classSubjectId"],
    });

    if (enrolled.length) {
      audienceConditions.push({
        audience: "SUBJECT",
        classSubjectId: {
          [Op.in]: enrolled.map((row) => row.classSubjectId),
        },
      });
    }
  }

  audienceConditions.push({
    audience: "INDIVIDUAL",
    targetUserId: user.id,
  });

  return {
    status: "PUBLISHED",
    createdBy: { [Op.ne]: user.id },
    schoolId: { [Op.or]: [user.schoolId, null] },
    [Op.or]: audienceConditions,
  };
};

// =====================================================
// RECIPIENTS + NOTIFICATIONS
// =====================================================

const findRecipients = async (announcement, transaction) => {
  const conditions = [
    { isActive: true },
    { id: { [Op.ne]: announcement.createdBy } },
    { role: { [Op.in]: ["admin", "teacher", "student"] } },
  ];

  if (announcement.schoolId) {
    conditions.push({ schoolId: announcement.schoolId });
  }

  switch (announcement.audience) {
    case "ADMIN":
      conditions.push({ role: "admin" });
      break;

    case "TEACHERS":
      conditions.push({ role: "teacher" });
      break;

    case "STUDENTS":
      conditions.push({ role: "student" });
      break;

        case "CLASS": {
      // Class ke students + uska Class Teacher
      const classRow = await Class.findByPk(announcement.classId, {
        attributes: ["id", "teacherId"],
        transaction,
      });

      const clauses = [
        { role: "student", classId: announcement.classId },
      ];

      if (classRow && classRow.teacherId) {
        clauses.push({ id: classRow.teacherId });
      }

      conditions.push({ [Op.or]: clauses });
      break;
    }

    case "SUBJECT": {
      const enrolled = await StudentSubject.findAll({
        where: {
          classSubjectId: announcement.classSubjectId,
          status: "active",
        },
        attributes: ["studentId"],
        transaction,
      });

      if (enrolled.length === 0) return [];

      conditions.push({ role: "student" });
      conditions.push({
        id: { [Op.in]: enrolled.map((row) => row.studentId) },
      });
      break;
    }

    case "INDIVIDUAL":
      conditions.push({ id: announcement.targetUserId });
      break;

    default:
      // EVERYONE: admin + teacher + student
      break;
  }

  return User.findAll({
    where: { [Op.and]: conditions },
    attributes: ["id"],
    transaction,
  });
};

const createNotificationsFor = async (announcement, transaction) => {
  const recipients = await findRecipients(announcement, transaction);

  if (recipients.length === 0) {
    return [];
  }

  const rows = recipients.map((recipient) =>
    createAnnouncementNotification({
      userId: recipient.id,
      announcementId: announcement.id,
      title: announcement.title,
    })
  );

  return Notification.bulkCreate(rows, { transaction });
};

// Socket emit commit ke BAAD. Fail ho to API 500 nahi deti.
const emitNotifications = (notifications) => {
  if (!notifications || notifications.length === 0) return;

  try {
    const io = getIO();

    notifications.forEach((notification) => {
      io.to(`user:${notification.userId}`).emit(
        "notification:new",
        notification
      );
    });
  } catch (error) {
    console.error(
      "[ANNOUNCEMENT] Real-time notification failed:",
      error.message
    );
  }
};

// Announcement ko PUBLISHED karo + notifications banao.
// Transaction ke andar chalta hai: kuch fail ho to sab wapas.
const publishInTransaction = async (
  announcement,
  transaction,
  { allowEmpty = false } = {}
) => {
  announcement.status = "PUBLISHED";
  announcement.publishedAt = new Date();

  await announcement.save({ transaction });

  const notifications = await createNotificationsFor(
    announcement,
    transaction
  );

  if (!allowEmpty && notifications.length === 0) {
    throw badRequest(
      "There are no active people in this audience, so nothing was sent.",
      "NO_RECIPIENTS"
    );
  }

  return notifications;
};

const withRecipientCount = (announcement, notifications) => ({
  ...announcement.toJSON(),
  recipientCount: notifications.length,
});

// =====================================================
// CREATE
// =====================================================

const createAnnouncementService = async ({ data, user }) => {
  const body = data || {};

  const title = normalizeTitle(body.title);
  const message = normalizeMessage(body.message);

  const audience = body.audience ?? "EVERYONE";
  const priority = body.priority ?? "MEDIUM";
  const status = body.status ?? "DRAFT";

  if (!PRIORITIES.includes(priority)) {
    throw badRequest("Priority is not valid.", "INVALID_PRIORITY");
  }

  if (!CREATE_STATUSES.includes(status)) {
    throw badRequest("Status is not valid.", "INVALID_STATUS");
  }

  const publishAt =
    status === "SCHEDULED" ? parsePublishAt(body.publishAt) : null;

  if (status === "SCHEDULED") {
    assertFutureDate(publishAt);
  }

  const schoolId = await resolveTargetSchoolId(user, body.schoolId);

  // Sirf wahi id rakhi jati hai jo audience ko chahiye.
  const classId = audience === "CLASS" ? body.classId : null;
  const classSubjectId =
    audience === "SUBJECT" ? body.classSubjectId : null;
  const targetUserId =
    audience === "INDIVIDUAL" ? body.targetUserId : null;

  await validateTargets({
    user,
    schoolId,
    audience,
    classId,
    classSubjectId,
    targetUserId,
  });

  const result = await sequelize.transaction(async (transaction) => {
    const announcement = await Announcement.create(
      {
        schoolId,
        title,
        message,
        audience,
        classId,
        classSubjectId,
        targetUserId,
        priority,
        status,
        publishAt,
        createdBy: user.id,
      },
      { transaction }
    );

    const notifications =
      status === "PUBLISHED"
        ? await publishInTransaction(announcement, transaction)
        : [];

    return { announcement, notifications };
  });

  emitNotifications(result.notifications);

  return withRecipientCount(
    result.announcement,
    result.notifications
  );
};

// =====================================================
// LIST: SENT / MANAGE
// =====================================================

const getAnnouncementsService = async (user) => {
  return Announcement.findAll({
    where: buildManageScope(user),
    include: INCLUDE_MANAGE,
    order: [["createdAt", "DESC"]],
  });
};

// =====================================================
// LIST: RECEIVED (inbox, sab roles)
// =====================================================

const getInboxService = async (user) => {
  // Super Admin sirf bhejta hai.
  if (user.role === "super_admin") {
    return [];
  }

  const where = await buildInboxWhere(user);

  return Announcement.findAll({
    where,
    include: INCLUDE_BASE,
    order: [
      [
        sequelize.literal(
          'COALESCE("Announcement"."publishedAt", "Announcement"."createdAt")'
        ),
        "DESC",
      ],
    ],
  });
};

// =====================================================
// GET SINGLE (manage ya received)
// =====================================================

const getAnnouncementByIdService = async ({
  announcementId,
  user,
}) => {
  let announcement = await Announcement.findOne({
    where: buildManageWhere(user, announcementId),
    include: INCLUDE_MANAGE,
  });

  if (!announcement && user.role !== "super_admin") {
    const inboxWhere = await buildInboxWhere(user);

    announcement = await Announcement.findOne({
      where: { [Op.and]: [{ id: announcementId }, inboxWhere] },
      include: INCLUDE_BASE,
    });
  }

  if (!announcement) {
    throw notFound();
  }

  return announcement;
};

// =====================================================
// UPDATE (sirf DRAFT / SCHEDULED)
// =====================================================

const updateAnnouncementService = async ({
  announcementId,
  data,
  user,
}) => {
  const body = data || {};

  const announcement = await Announcement.findOne({
    where: buildManageWhere(user, announcementId),
  });

  if (!announcement) {
    throw notFound();
  }

  if (!EDITABLE_STATUSES.includes(announcement.status)) {
    throw badRequest(
      "Only draft or scheduled announcements can be edited.",
      "ANNOUNCEMENT_NOT_EDITABLE"
    );
  }

  const title =
    body.title !== undefined
      ? normalizeTitle(body.title)
      : announcement.title;

  const message =
    body.message !== undefined
      ? normalizeMessage(body.message)
      : announcement.message;

  const audience = body.audience ?? announcement.audience;
  const priority = body.priority ?? announcement.priority;

  if (!PRIORITIES.includes(priority)) {
    throw badRequest("Priority is not valid.", "INVALID_PRIORITY");
  }

  // Schedule ka time sirf SCHEDULED announcement ka hota hai.
  let publishAt = null;

  if (announcement.status === "SCHEDULED") {
    publishAt =
      body.publishAt !== undefined
        ? parsePublishAt(body.publishAt)
        : announcement.publishAt
        ? new Date(announcement.publishAt)
        : null;

    assertFutureDate(publishAt);
  }

  // Audience badalne par purani class/subject/user khud saaf.
  const classId =
    audience === "CLASS"
      ? body.classId !== undefined
        ? body.classId
        : announcement.classId
      : null;

  const classSubjectId =
    audience === "SUBJECT"
      ? body.classSubjectId !== undefined
        ? body.classSubjectId
        : announcement.classSubjectId
      : null;

  const targetUserId =
    audience === "INDIVIDUAL"
      ? body.targetUserId !== undefined
        ? body.targetUserId
        : announcement.targetUserId
      : null;

  // School edit se nahi badalta.
  await validateTargets({
    user,
    schoolId: announcement.schoolId,
    audience,
    classId,
    classSubjectId,
    targetUserId,
  });

  announcement.title = title;
  announcement.message = message;
  announcement.audience = audience;
  announcement.priority = priority;
  announcement.publishAt = publishAt;
  announcement.classId = classId;
  announcement.classSubjectId = classSubjectId;
  announcement.targetUserId = targetUserId;

  await announcement.save();

  return announcement;
};

// =====================================================
// DELETE
// =====================================================

const deleteAnnouncementService = async ({
  announcementId,
  user,
}) => {
  const announcement = await Announcement.findOne({
    where: buildManageWhere(user, announcementId),
  });

  if (!announcement) {
    throw notFound();
  }

  await sequelize.transaction(async (transaction) => {
    // Notifications bhi hatao (dead links na rahein).
    await Notification.destroy({
      where: {
        entityType: "announcement",
        entityId: announcement.id,
      },
      transaction,
    });

    await announcement.destroy({ transaction });
  });

  return announcement;
};

// =====================================================
// STATUS CHANGE (publish / schedule / unschedule / archive)
// =====================================================

const updateAnnouncementStatusService = async ({
  announcementId,
  status,
  publishAt: requestedPublishAt,
  user,
}) => {
  if (typeof status !== "string" || !ALL_STATUSES.includes(status)) {
    throw badRequest("Status is not valid.", "INVALID_STATUS");
  }

  const where = buildManageWhere(user, announcementId);

  const result = await sequelize.transaction(async (transaction) => {
    // Row lock: do saath clicks par notifications dohri nahi banengi.
    const announcement = await Announcement.findOne({
      where,
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!announcement) {
      throw notFound();
    }

    const allowed = STATUS_TRANSITIONS[announcement.status] || [];

    if (!allowed.includes(status)) {
      throw badRequest(
        `Announcement cannot be changed from ${announcement.status} to ${status}.`,
        "INVALID_STATUS_TRANSITION"
      );
    }

    if (status === "SCHEDULED") {
      const publishAt =
        requestedPublishAt !== undefined
          ? parsePublishAt(requestedPublishAt)
          : announcement.publishAt
          ? new Date(announcement.publishAt)
          : null;

      assertFutureDate(publishAt);

      announcement.publishAt = publishAt;
      announcement.status = "SCHEDULED";

      await announcement.save({ transaction });

      return { announcement, notifications: [] };
    }

    if (status === "DRAFT") {
      announcement.publishAt = null;
      announcement.status = "DRAFT";

      await announcement.save({ transaction });

      return { announcement, notifications: [] };
    }

    if (status === "PUBLISHED") {
      const notifications = await publishInTransaction(
        announcement,
        transaction
      );

      return { announcement, notifications };
    }

    // ARCHIVED
    announcement.status = "ARCHIVED";

    await announcement.save({ transaction });

    return { announcement, notifications: [] };
  });

  emitNotifications(result.notifications);

  return withRecipientCount(
    result.announcement,
    result.notifications
  );
};

// =====================================================
// JOB: DUE SCHEDULED ANNOUNCEMENTS KO PUBLISH KARO
// =====================================================

const publishDueAnnouncements = async () => {
  const due = await Announcement.findAll({
    where: {
      status: "SCHEDULED",
      publishAt: { [Op.lte]: new Date() },
    },
    attributes: ["id"],
    order: [["publishAt", "ASC"]],
    limit: 50,
  });

  let publishedCount = 0;

  for (const row of due) {
    try {
      const notifications = await sequelize.transaction(
        async (transaction) => {
          const announcement = await Announcement.findOne({
            where: { id: row.id, status: "SCHEDULED" },
            transaction,
            lock: transaction.LOCK.UPDATE,
          });

          if (
            !announcement ||
            new Date(announcement.publishAt) > new Date()
          ) {
            return null;
          }

          return publishInTransaction(announcement, transaction, {
            allowEmpty: true,
          });
        }
      );

      if (notifications) {
        emitNotifications(notifications);
        publishedCount += 1;
      }
    } catch (error) {
      console.error(
        `[ANNOUNCEMENT JOB] Could not publish ${row.id}:`,
        error.message
      );
    }
  }

  return publishedCount;
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createAnnouncementService,
  getAnnouncementsService,
  getInboxService,
  getAnnouncementByIdService,
  updateAnnouncementService,
  deleteAnnouncementService,
  updateAnnouncementStatusService,
  publishDueAnnouncements,
};// const { Op } = require("sequelize");

// const {
//   Announcement,
//   User,
//   Class,
//   School,
//   Notification,
// } = require("../models");

// const AppError = require("../utils/AppError");

// const {
//   createAnnouncementNotification,
// } = require("./notification/notificationFactory");

// const { getIO } = require("../config/socket");

// // =====================================================
// // CREATE ANNOUNCEMENT
// // =====================================================

// const createAnnouncementService = async ({
//   data,
//   user,
// }) => {
//   const {
//     title,
//     message,
//     audience,
//     schoolId,
//     classId,
//     targetUserId,
//     priority,
//     status,
//     publishAt,
//   } = data;

//   // ===================================================
//   // DETERMINE TARGET SCHOOL
//   // ===================================================

//   let targetSchoolId = null;

//   // SUPER ADMIN
//   if (user.role === "super_admin") {
//     // null = all schools
//     // UUID = specific school
//     targetSchoolId = schoolId || null;

//     // If a specific school was selected,
//     // verify that school exists.
//     if (targetSchoolId) {
//       const school = await School.findByPk(
//         targetSchoolId
//       );

//       if (!school) {
//         throw new AppError(
//           "Selected school not found.",
//           404,
//           "SCHOOL_NOT_FOUND"
//         );
//       }
//     }
//   }

//   // ADMIN / TEACHER
//   else {
//     targetSchoolId = user.schoolId;

//     if (!targetSchoolId) {
//       throw new AppError(
//         "You are not assigned to a school.",
//         403,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     // They cannot target another school.
//     if (
//       schoolId &&
//       schoolId !== user.schoolId
//     ) {
//       throw new AppError(
//         "You can only create announcements for your school.",
//         403,
//         "INVALID_SCHOOL"
//       );
//     }
//   }

//   // ===================================================
//   // BASIC VALIDATION
//   // ===================================================

//   if (
//     audience === "CLASS" &&
//     !classId
//   ) {
//     throw new AppError(
//       "Class is required when audience is CLASS.",
//       400,
//       "CLASS_REQUIRED"
//     );
//   }

//   if (
//     audience !== "CLASS" &&
//     classId
//   ) {
//     throw new AppError(
//       "Class should only be selected when audience is CLASS.",
//       400,
//       "INVALID_CLASS_SELECTION"
//     );
//   }

//   // ===================================================
//   // INDIVIDUAL VALIDATION
//   // ===================================================

//   if (
//     audience === "INDIVIDUAL" &&
//     !targetUserId
//   ) {
//     throw new AppError(
//       "User is required when audience is INDIVIDUAL.",
//       400,
//       "USER_REQUIRED"
//     );
//   }

//   if (
//     audience !== "INDIVIDUAL" &&
//     targetUserId
//   ) {
//     throw new AppError(
//       "User should only be selected when audience is INDIVIDUAL.",
//       400,
//       "INVALID_USER_SELECTION"
//     );
//   }

//   // ===================================================
//   // VERIFY INDIVIDUAL TARGET USER
//   // ===================================================

//   if (audience === "INDIVIDUAL") {
//     const targetUserWhere = {
//       id: targetUserId,
//       isActive: true,
//     };

//     // If a specific school is targeted,
//     // individual user must belong to that school.
//     if (targetSchoolId) {
//       targetUserWhere.schoolId =
//         targetSchoolId;
//     }

//     const targetUser =
//       await User.findOne({
//         where: targetUserWhere,
//         attributes: ["id", "role", "schoolId"],
//       });

//     if (!targetUser) {
//       throw new AppError(
//         "Selected user does not belong to the selected school or is inactive.",
//         403,
//         "INVALID_TARGET_USER"
//       );
//     }
//   }

//   // ===================================================
//   // CLASS VALIDATION
//   // ===================================================

//   if (audience === "CLASS") {
//     const classWhere = {
//       id: classId,
//     };

//     // A class must belong to the selected school.
//     if (targetSchoolId) {
//       classWhere.schoolId =
//         targetSchoolId;
//     }

//     const classRecord =
//       await Class.findOne({
//         where: classWhere,
//       });

//     if (!classRecord) {
//       throw new AppError(
//         "Selected class does not belong to the selected school.",
//         403,
//         "INVALID_CLASS"
//       );
//     }
//   }

//   // ===================================================
//   // CREATE ANNOUNCEMENT
//   // ===================================================

//   const announcement =
//     await Announcement.create({
//       schoolId: targetSchoolId,

//       title,
//       message,
//       audience,

//       classId:
//         audience === "CLASS"
//           ? classId
//           : null,

//       targetUserId:
//         audience === "INDIVIDUAL"
//           ? targetUserId
//           : null,

//       priority,
//       status,

//       publishAt:
//         status === "SCHEDULED"
//           ? publishAt
//           : null,

//       createdBy: user.id,
//     });

//   // ===================================================
//   // DRAFT / SCHEDULED
//   // ===================================================

//   if (
//     status === "DRAFT" ||
//     status === "SCHEDULED"
//   ) {
//     return announcement;
//   }

//   // ===================================================
//   // PUBLISHED → FIND RECIPIENTS
//   // ===================================================

//   const recipientWhere = {
//     isActive: true,
//   };

//   // ===================================================
//   // SCHOOL FILTER
//   // ===================================================

//   // targetSchoolId = null
//   // means ALL SCHOOLS.

//   if (targetSchoolId) {
//     recipientWhere.schoolId =
//       targetSchoolId;
//   }

//   // ===================================================
//   // AUDIENCE FILTER
//   // ===================================================

//   // EVERYONE
//   // Admin + Teacher + Student
//   if (audience === "EVERYONE") {
//     recipientWhere.role = {
//       [Op.in]: [
//         "admin",
//         "teacher",
//         "student",
//       ],
//     };
//   }

//   // ADMIN
//   if (audience === "ADMIN") {
//     recipientWhere.role = "admin";
//   }

//   // TEACHERS
//   if (audience === "TEACHERS") {
//     recipientWhere.role = "teacher";
//   }

//   // STUDENTS
//   if (audience === "STUDENTS") {
//     recipientWhere.role = "student";
//   }

//   // CLASS
//   if (audience === "CLASS") {
//     recipientWhere.role = "student";
//     recipientWhere.classId = classId;
//   }

//   // INDIVIDUAL
//   if (audience === "INDIVIDUAL") {
//     recipientWhere.id = targetUserId;
//   }

//   // ===================================================
//   // FIND RECIPIENTS
//   // ===================================================

//   const recipients =
//     await User.findAll({
//       where: recipientWhere,
//       attributes: ["id"],
//     });

//   console.log("ANNOUNCEMENT RECIPIENTS:", recipients.length);
//   // ===================================================
//   // NO RECIPIENTS
//   // ===================================================

//   if (recipients.length === 0) {
//     return announcement;
//   }

//   // ===================================================
//   // CREATE NOTIFICATION OBJECTS
//   // ===================================================

//   const notifications =
//     recipients.map(
//       (recipient) =>
//         createAnnouncementNotification({
//           userId: recipient.id,
//           announcementId:
//             announcement.id,
//           title:
//             announcement.title,
//         })
//     );

//   // ===================================================
//   // SAVE NOTIFICATIONS
//   // ===================================================

//   const createdNotifications =
//     await Notification.bulkCreate(
//       notifications
//     );

//   // ===================================================
//   // REAL-TIME SOCKET NOTIFICATIONS
//   // ===================================================

//   const io = getIO();

//   createdNotifications.forEach(
//     (notification) => {
//       io
//         .to(
//           `user:${notification.userId}`
//         )
//         .emit(
//           "notification:new",
//           notification
//         );
//     }
//   );

//   return announcement;
// };

// // =====================================================
// // GET ALL ANNOUNCEMENTS
// // =====================================================

// const getAnnouncementsService = async (user) => {
//   const where = {};

//   // SUPER ADMIN
//   // Can see announcements from all schools
//   if (user.role === "super_admin") {
//     // No school filter
//   }

//   // ADMIN / TEACHER
//   // Can only see announcements of their own school
//   else {
//     if (!user.schoolId) {
//       throw new AppError(
//         "You are not assigned to a school.",
//         403,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     where.schoolId = user.schoolId;
//   }

//   const announcements = await Announcement.findAll({
//     where,
//     include: [
//       {
//         model: School,
//         as: "school",
//         attributes: ["id", "name"],
//       },
//       {
//         model: User,
//         as: "creator",
//         attributes: ["id", "firstName", "lastName"],
//       },
//       {
//         model: Class,
//         as: "class",
//         attributes: ["id", "name"],
//       },
//     ],
//     order: [["createdAt", "DESC"]],
//   });

//   return announcements;
// };

// // =====================================================
// // GET SINGLE ANNOUNCEMENT
// // =====================================================

// const getAnnouncementByIdService = async ({
//   announcementId,
//   user,
// }) => {
//   const where = {
//     id: announcementId,
//   };

//   // ADMIN / TEACHER → only own school
//   if (user.role !== "super_admin") {
//     if (!user.schoolId) {
//       throw new AppError(
//         "You are not assigned to a school.",
//         403,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     where.schoolId = user.schoolId;
//   }

//   const announcement = await Announcement.findOne({
//     where,
//     include: [
//       {
//         model: School,
//         as: "school",
//         attributes: ["id", "name"],
//       },
//       {
//         model: User,
//         as: "creator",
//         attributes: ["id", "firstName", "lastName"],
//       },
//       {
//         model: Class,
//         as: "class",
//         attributes: ["id", "name"],
//       },
//     ],
//   });

//   if (!announcement) {
//     throw new AppError(
//       "Announcement not found.",
//       404,
//       "ANNOUNCEMENT_NOT_FOUND"
//     );
//   }

//   return announcement;
// };


// // =====================================================
// // UPDATE ANNOUNCEMENT
// // =====================================================

// const updateAnnouncementService = async ({
//   announcementId,
//   data,
//   user,
// }) => {
//   const where = {
//     id: announcementId,
//   };

//   // ADMIN / TEACHER → only own school
//   if (user.role !== "super_admin") {
//     if (!user.schoolId) {
//       throw new AppError(
//         "You are not assigned to a school.",
//         403,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     where.schoolId = user.schoolId;
//   }

//   const announcement = await Announcement.findOne({
//     where,
//   });

//   if (!announcement) {
//     throw new AppError(
//       "Announcement not found.",
//       404,
//       "ANNOUNCEMENT_NOT_FOUND"
//     );
//   }

//   if (announcement.status === "PUBLISHED") {
//     throw new AppError(
//       "Published announcements cannot be edited.",
//       400,
//       "PUBLISHED_ANNOUNCEMENT_CANNOT_BE_EDITED"
//     );
//   }

//   // ---------------------------------------------------
//   // Only update allowed fields
//   // ---------------------------------------------------

//   const allowedFields = [
//     "title",
//     "message",
//     "audience",
//     "schoolId",
//     "classId",
//     "targetUserId",
//     "priority",
//     "publishAt",
//   ];

//   allowedFields.forEach((field) => {
//     if (data[field] !== undefined) {
//       announcement[field] = data[field];
//     }
//   });

//   // ---------------------------------------------------
//   // ADMIN / TEACHER cannot change school
//   // ---------------------------------------------------

//   if (user.role !== "super_admin") {
//     announcement.schoolId = user.schoolId;
//   }

//   await announcement.save();

//   return announcement;
// };


// // =====================================================
// // DELETE ANNOUNCEMENT
// // =====================================================

// const deleteAnnouncementService = async ({
//   announcementId,
//   user,
// }) => {
//   const where = {
//     id: announcementId,
//   };

//   // ADMIN / TEACHER → only own school
//   if (user.role !== "super_admin") {
//     if (!user.schoolId) {
//       throw new AppError(
//         "You are not assigned to a school.",
//         403,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     where.schoolId = user.schoolId;
//   }

//   const announcement = await Announcement.findOne({
//     where,
//   });

//   if (!announcement) {
//     throw new AppError(
//       "Announcement not found.",
//       404,
//       "ANNOUNCEMENT_NOT_FOUND"
//     );
//   }

//   await announcement.destroy();

//   return announcement;
// };


// // =====================================================
// // UPDATE ANNOUNCEMENT STATUS
// // =====================================================

// const updateAnnouncementStatusService = async ({
//   announcementId,
//   status,
//   user,
// }) => {
//   const where = {
//     id: announcementId,
//   };

//   // ===================================================
//   // SCHOOL ACCESS
//   // ===================================================

//   if (user.role !== "super_admin") {
//     if (!user.schoolId) {
//       throw new AppError(
//         "You are not assigned to a school.",
//         403,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     where.schoolId = user.schoolId;
//   }

//   // ===================================================
//   // FIND ANNOUNCEMENT
//   // ===================================================

//   const announcement = await Announcement.findOne({
//     where,
//   });

//   if (!announcement) {
//     throw new AppError(
//       "Announcement not found.",
//       404,
//       "ANNOUNCEMENT_NOT_FOUND"
//     );
//   }

//   // ===================================================
//   // STATUS TRANSITIONS
//   // ===================================================

//   const allowedTransitions = {
//     DRAFT: ["PUBLISHED", "SCHEDULED"],
//     SCHEDULED: ["PUBLISHED", "ARCHIVED"],
//     PUBLISHED: ["ARCHIVED"],
//     ARCHIVED: [],
//   };

//   const currentStatus = announcement.status;

//   if (
//     !allowedTransitions[currentStatus].includes(status)
//   ) {
//     throw new AppError(
//       `Announcement cannot be changed from ${currentStatus} to ${status}.`,
//       400,
//       "INVALID_STATUS_TRANSITION"
//     );
//   }

//   // ===================================================
//   // SAVE STATUS
//   // ===================================================

//   announcement.status = status;

//   await announcement.save();

//   // ===================================================
//   // ONLY PUBLISH NEEDS NOTIFICATIONS
//   // ===================================================

//   if (status !== "PUBLISHED") {
//     return announcement;
//   }

//   // ===================================================
//   // FIND RECIPIENTS
//   // ===================================================

//   const recipientWhere = {
//     isActive: true,
//   };

//   // ---------------------------------------------------
//   // SCHOOL FILTER
//   // ---------------------------------------------------

//   if (announcement.schoolId) {
//     recipientWhere.schoolId =
//       announcement.schoolId;
//   }

//   // ---------------------------------------------------
//   // AUDIENCE FILTER
//   // ---------------------------------------------------

//   if (announcement.audience === "EVERYONE") {
//     recipientWhere.role = {
//       [Op.in]: [
//         "admin",
//         "teacher",
//         "student",
//       ],
//     };
//   }

//   if (announcement.audience === "ADMIN") {
//     recipientWhere.role = "admin";
//   }

//   if (announcement.audience === "TEACHERS") {
//     recipientWhere.role = "teacher";
//   }

//   if (announcement.audience === "STUDENTS") {
//     recipientWhere.role = "student";
//   }

//   if (announcement.audience === "CLASS") {
//     recipientWhere.role = "student";
//     recipientWhere.classId =
//       announcement.classId;
//   }

//   if (announcement.audience === "INDIVIDUAL") {
//     recipientWhere.id =
//       announcement.targetUserId;
//   }

//   // ===================================================
//   // GET RECIPIENTS
//   // ===================================================

//   const recipients = await User.findAll({
//     where: recipientWhere,
//     attributes: ["id"],
//   });

//   console.log(
//     "ANNOUNCEMENT RECIPIENTS:",
//     recipients.length
//   );

//   // ===================================================
//   // NO RECIPIENTS
//   // ===================================================

//   if (recipients.length === 0) {
//     return announcement;
//   }

//   // ===================================================
//   // CREATE NOTIFICATIONS
//   // ===================================================

//   const notifications = recipients.map(
//     (recipient) =>
//       createAnnouncementNotification({
//         userId: recipient.id,
//         announcementId: announcement.id,
//         title: announcement.title,
//       })
//   );

//   // ===================================================
//   // SAVE NOTIFICATIONS
//   // ===================================================

//   const createdNotifications =
//     await Notification.bulkCreate(
//       notifications
//     );

//   // ===================================================
//   // REAL-TIME SOCKET NOTIFICATIONS
//   // ===================================================

//   const io = getIO();

//   createdNotifications.forEach(
//     (notification) => {
//       io
//         .to(`user:${notification.userId}`)
//         .emit(
//           "notification:new",
//           notification
//         );
//     }
//   );

//   return announcement;
// };

// // =====================================================
// // EXPORT
// // =====================================================

// module.exports = {
//   createAnnouncementService,
//   getAnnouncementsService,
//   getAnnouncementByIdService,
//   updateAnnouncementService,
//   deleteAnnouncementService,
//   updateAnnouncementStatusService,
// };

