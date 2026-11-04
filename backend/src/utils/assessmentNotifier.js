// =====================================================
// ASSESSMENT NOTIFIER
// =====================================================
// Saves a Notification row for each user and pushes it
// to the user's private Socket.IO room (user:<id>).
//
// A notification problem must NEVER break the main
// action (publish, submit, release), so every function
// here catches its own errors.
// =====================================================

const { Notification } = require("../models");
const { getIO } = require("../config/socket");
const NOTIFICATION_TYPES = require("../constants/notificationTypes");

// Name of the socket event sent to the browser.
// Use the same name your frontend already listens to.
const SOCKET_EVENT = "notification:new";

const CHUNK_SIZE = 500;

const TYPE_LABELS = {
  assignment: "Assignment",
  quiz: "Quiz",
  exam: "Exam",
  project: "Project",
};

const labelOf = (assessment) =>
  TYPE_LABELS[assessment.type] || "Assessment";

const formatDate = (value) => {
  if (!value) return null;

  return new Date(value).toISOString().slice(0, 16).replace("T", " ") + " UTC";
};

// =====================================================
// CORE
// =====================================================

const notifyUsers = async ({
  userIds,
  type,
  title,
  message,
  entityId = null,
  entityType = null,
}) => {
  try {
    const ids = [...new Set((userIds || []).filter(Boolean).map(String))];

    if (ids.length === 0) {
      return 0;
    }

    let io = null;

    try {
      io = getIO();
    } catch (error) {
      io = null; // socket not started (for example in tests)
    }

    for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
      const chunk = ids.slice(i, i + CHUNK_SIZE);

      const created = await Notification.bulkCreate(
        chunk.map((userId) => ({
          userId,
          type,
          title,
          message,
          entityId,
          entityType,
        })),
        { returning: true }
      );

      if (io) {
        for (const notification of created) {
          const plain =
            typeof notification.toJSON === "function"
              ? notification.toJSON()
              : notification;

          io.to(`user:${plain.userId}`).emit(SOCKET_EVENT, plain);
        }
      }
    }

    return ids.length;
  } catch (error) {
    console.error("[ASSESSMENT NOTIFY] Failed:", error.message);
    return 0;
  }
};

// =====================================================
// EVENTS
// =====================================================

const notifyAssessmentPublished = (assessment, studentIds) => {
  const due = formatDate(assessment.dueAt);

  return notifyUsers({
    userIds: studentIds,
    type: NOTIFICATION_TYPES.ASSESSMENT_PUBLISHED,
    title: `New ${labelOf(assessment)}: ${assessment.title}`,
    message: due
      ? `A new ${labelOf(assessment).toLowerCase()} is available. Due: ${due}.`
      : `A new ${labelOf(assessment).toLowerCase()} is available.`,
    entityId: assessment.id,
    entityType: "assessment",
  });
};

const notifyAssessmentClosed = (assessment, studentIds) =>
  notifyUsers({
    userIds: studentIds,
    type: NOTIFICATION_TYPES.ASSESSMENT_CLOSED,
    title: `${labelOf(assessment)} closed: ${assessment.title}`,
    message: `This ${labelOf(assessment).toLowerCase()} is now closed.`,
    entityId: assessment.id,
    entityType: "assessment",
  });

// Tells the teacher (and the creator) that a student submitted.
const notifySubmissionReceived = ({
  assessment,
  teacherId,
  submitterId,
  submitterName,
  isLate = false,
}) => {
  const recipients = [teacherId, assessment.createdBy].filter(
    (id) => id && String(id) !== String(submitterId)
  );

  return notifyUsers({
    userIds: recipients,
    type: NOTIFICATION_TYPES.ASSESSMENT_SUBMITTED,
    title: `New submission: ${assessment.title}`,
    message: `${submitterName || "A student"} submitted ${
      assessment.title
    }${isLate ? " (late)" : ""}.`,
    entityId: assessment.id,
    entityType: "assessment",
  });
};

const notifyResultsReleased = (assessment, studentIds) =>
  notifyUsers({
    userIds: studentIds,
    type: NOTIFICATION_TYPES.ASSESSMENT_RESULT_RELEASED,
    title: `Result released: ${assessment.title}`,
    message: `Your result for ${assessment.title} is now available.`,
    entityId: assessment.id,
    entityType: "assessment",
  });

const notifyGroupAssigned = (group, studentIds) =>
  notifyUsers({
    userIds: studentIds,
    type: NOTIFICATION_TYPES.PROJECT_GROUP_ASSIGNED,
    title: `You were added to a project group`,
    message: `You are now a member of the group "${group.name}".`,
    entityId: group.id,
    entityType: "project_group",
  });

module.exports = {
  SOCKET_EVENT,
  notifyUsers,
  notifyAssessmentPublished,
  notifyAssessmentClosed,
  notifySubmissionReceived,
  notifyResultsReleased,
  notifyGroupAssigned,
};