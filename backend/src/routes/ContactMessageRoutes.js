const express = require("express");

const router = express.Router();


const {
  createContactMessage,

  getContactMessages,

  getContactMessageID,

  updateContactMessageStatus,
} = require("../controllers/ContactMessageController");


const authorize =
  require("../middleware/roleMiddleware");

const protect =
  require("../middleware/authMiddleware");


/* =====================================================
   CREATE CONTACT MESSAGE
   Public
===================================================== */

router.post(
  "/",
  createContactMessage
);


/* =====================================================
   GET ALL CONTACT MESSAGES
   Super Admin only
===================================================== */

router.get(
  "/",
  protect,
  authorize("super_admin"),
  getContactMessages
);


/* =====================================================
   GET CONTACT MESSAGE BY ID
   Super Admin only
===================================================== */

router.get(
  "/:id",
  protect,
  authorize("super_admin"),
  getContactMessageID
);


/* =====================================================
   UPDATE STATUS
   Super Admin only
===================================================== */

router.patch(
  "/:id/status",
  protect,
  authorize("super_admin"),
  updateContactMessageStatus
);


module.exports = router;