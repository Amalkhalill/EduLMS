const {
  ContactMessage,
  User,
  Notification,
} = require("../models");

const validateContactMessage =
  require("../validators/contactValidator");

const validateContactMessageStatus =
  require("../validators/contactStatusValidator");

const {
  createContactMessageNotification,
} = require("./notification/notificationFactory");

const { getIO } = require("../config/socket");

const AppError = require("../utils/AppError");
const sendResendEmail = require("../utils/sendResendEmail");


/* =====================================================
   CREATE CONTACT MESSAGE
===================================================== */

const createContactMessageService = async (data) => {

  // ===================================================
  // VALIDATE REQUEST
  // ===================================================

  validateContactMessage(data);


  // ===================================================
  // PREPARE DATA
  // ===================================================

  const contactMessageData = {
    fullName: data.fullName.trim(),

    email: data.email.trim().toLowerCase(),

    phone: data.phone?.trim() || null,

    schoolName:
      data.schoolName?.trim() || null,

    subject: data.subject.trim(),

    message: data.message.trim(),
  };


  // ===================================================
  // SAVE CONTACT MESSAGE
  // ===================================================

  const contactMessage =
    await ContactMessage.create(
      contactMessageData
    );


  // ===================================================
  // FIND ACTIVE SUPER ADMINS
  // ===================================================

 const superAdmins =
  await User.findAll({
    where: {
      role: "super_admin",
      isActive: true,
    },
    attributes: ["id", "email"],
  });


  // ===================================================
  // IF NO SUPER ADMIN EXISTS
  // ===================================================

  if (superAdmins.length === 0) {
    return contactMessage;
  }

  
  // ===================================================
  // SEND EMAIL TO ACTIVE SUPER ADMINS
  // ===================================================

  for (const superAdmin of superAdmins) {
    try {
      await sendResendEmail(
        superAdmin.email,
        `New Contact Message - ${contactMessage.subject}`,
        `
          <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
            <h2>New Contact Message Received</h2>

            <p>A new message has been submitted through the EduLMS contact form.</p>

            <p><strong>Name:</strong> ${contactMessage.fullName}</p>
            <p><strong>Email:</strong> ${contactMessage.email}</p>
            <p><strong>Phone:</strong> ${contactMessage.phone || "Not provided"}</p>
            <p><strong>School Name:</strong> ${contactMessage.schoolName || "Not provided"}</p>
            <p><strong>Subject:</strong> ${contactMessage.subject}</p>

            <p><strong>Message:</strong></p>
            <div style="padding: 12px; background: #f4f6f8; border-radius: 6px;">
              ${contactMessage.message}
            </div>
          </div>
        `,
        contactMessage.email
      );

      console.log(
        `Contact email sent to ${superAdmin.email}`
      );
    } catch (error) {
      console.error(
        `Failed to send contact email to ${superAdmin.email}:`,
        error.message
      );
    }
  }



  // ===================================================
  // CREATE NOTIFICATIONS
  // ===================================================

  const notifications =
    superAdmins.map(
      (superAdmin) =>
        createContactMessageNotification({
          userId: superAdmin.id,

          contactMessageId:
            contactMessage.id,

          fullName:
            contactMessage.fullName,

          subject:
            contactMessage.subject,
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
  // REAL-TIME NOTIFICATIONS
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


  return contactMessage;
};


/* =====================================================
   GET ALL CONTACT MESSAGES
===================================================== */

const getContactMessagesService =
  async () => {

    return await ContactMessage.findAll({
      order: [
        ["createdAt", "DESC"],
      ],
    });

  };


/* =====================================================
   GET CONTACT MESSAGE BY ID
===================================================== */

const getContactMessageByID =
  async (id) => {

    const contactMessage =
      await ContactMessage.findOne({
        where: {
          id,
        },
      });


    if (!contactMessage) {

      throw new AppError(
        "Contact message not found.",
        404,
        "CONTACT_MESSAGE_NOT_FOUND"
      );

    }


    return contactMessage;
  };


/* =====================================================
   UPDATE CONTACT MESSAGE STATUS
===================================================== */

const updateContactMessageStatusService =
  async (
    id,
    status
  ) => {

    // Find message

    const contactMessage =
      await ContactMessage.findByPk(id);


    if (!contactMessage) {

      throw new AppError(
        "Contact message not found.",
        404,
        "CONTACT_MESSAGE_NOT_FOUND"
      );

    }


    // Validate transition

    validateContactMessageStatus(
      contactMessage.status,
      status
    );


    // Update

    contactMessage.status =
      status;


    await contactMessage.save();


    return contactMessage;
  };


module.exports = {
  createContactMessageService,

  getContactMessagesService,

  getContactMessageByID,

  updateContactMessageStatusService,
};