const NOTIFICATION_TYPES = require("../../constants/notificationTypes");

const createNotification = ({
  userId,
  type,
  title,
  message,
  entityId = null,
  entityType = null,
}) => {
  return {
    userId,
    type,
    title,
    message,
    entityId,
    entityType,
    isRead: false,
  };
};

const createAssignmentPublishedNotification = ({
  userId,
  assignmentId,
  title,
}) => {
  return createNotification({
    userId,
    type: NOTIFICATION_TYPES.ASSIGNMENT_PUBLISHED,
    title: "New Assignment",
    message: `${title} has been published.`,
    entityId: assignmentId,
    entityType: "assignment",
  });
};


const createAnnouncementNotification = ({
  userId,
  announcementId,
  title,
}) => {
  return createNotification({
    userId,
    type: NOTIFICATION_TYPES.ANNOUNCEMENT_CREATED,
    title: "New Announcement",
    message: `${title} has been published.`,
    entityId: announcementId,
    entityType: "announcement",
  });
};

const createDemoRequestNotification = ({
  userId,
  demoRequestId,
  fullName,
  instituteName,
}) => {
  return createNotification({
    userId,
    type: NOTIFICATION_TYPES.DEMO_REQUEST_RECEIVED,
    title: "New Demo Request",
    message: `${fullName} from ${instituteName} has submitted a demo request.`,
    entityId: demoRequestId,
    entityType: "demo_request",
  });
};
const createContactMessageNotification = ({
  userId,
  contactMessageId,
  fullName,
  subject,
}) => {
  return createNotification({
    userId,

    type: NOTIFICATION_TYPES.CONTACT_MESSAGE_RECEIVED,

    title: "New Contact Message",

    message: `${fullName} sent a new contact message about ${subject}.`,

    entityId: contactMessageId,

    entityType: "contact_message",
  });
};
module.exports = {
  createNotification,
  createAssignmentPublishedNotification,
  createAnnouncementNotification,
  createDemoRequestNotification,
  createContactMessageNotification,
};