const asyncHandler =
  require("../middleware/asyncHandler");


const {
  createContactMessageService,

  getContactMessagesService,

  getContactMessageByID,

  updateContactMessageStatusService,
} = require("../services/contactMessageService");


/* =====================================================
   CREATE CONTACT MESSAGE
===================================================== */

const createContactMessage =
  asyncHandler(
    async (req, res) => {

      const contactMessage =
        await createContactMessageService(
          req.body
        );


      return res.status(201).json({
        success: true,

        message:
          "Contact message submitted successfully.",

        data: contactMessage,
      });

    }
  );


/* =====================================================
   GET ALL CONTACT MESSAGES
===================================================== */

const getContactMessages =
  asyncHandler(
    async (req, res) => {

      const contactMessages =
        await getContactMessagesService();


      return res.status(200).json({
        success: true,

        data: contactMessages,
      });

    }
  );


/* =====================================================
   GET CONTACT MESSAGE BY ID
===================================================== */

const getContactMessageID =
  asyncHandler(
    async (req, res) => {

      const contactMessage =
        await getContactMessageByID(
          req.params.id
        );


      return res.status(200).json({
        success: true,

        data: contactMessage,
      });

    }
  );


/* =====================================================
   UPDATE STATUS
===================================================== */

const updateContactMessageStatus =
  asyncHandler(
    async (req, res) => {

      const { id } =
        req.params;

      const { status } =
        req.body;


      const contactMessage =
        await updateContactMessageStatusService(
          id,
          status
        );


      return res.status(200).json({
        success: true,

        message:
          "Contact message status updated successfully.",

        data: contactMessage,
      });

    }
  );


module.exports = {
  createContactMessage,

  getContactMessages,

  getContactMessageID,

  updateContactMessageStatus,
};