const asyncHandler = require("../middleware/asyncHandler");

const {
  createAnnouncementService,
  getAnnouncementsService,
  getInboxService,
  getAnnouncementByIdService,
  updateAnnouncementService,
  deleteAnnouncementService,
  updateAnnouncementStatusService,
} = require("../services/announcementService");

// CREATE
const createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await createAnnouncementService({
    data: req.body,
    user: req.user,
  });

  return res.status(201).json({
    success: true,
    message: "Announcement created successfully.",
    data: announcement,
  });
});

// GET ALL (Sent / Manage)
const getAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await getAnnouncementsService(req.user);

  return res.status(200).json({
    success: true,
    message: "Announcements fetched successfully.",
    data: announcements,
  });
});

// GET INBOX (Received, sab roles)
const getInbox = asyncHandler(async (req, res) => {
  const announcements = await getInboxService(req.user);

  return res.status(200).json({
    success: true,
    message: "Announcements fetched successfully.",
    data: announcements,
  });
});

// GET SINGLE
const getAnnouncementById = asyncHandler(async (req, res) => {
  const announcement = await getAnnouncementByIdService({
    announcementId: req.params.id,
    user: req.user,
  });

  return res.status(200).json({
    success: true,
    message: "Announcement fetched successfully.",
    data: announcement,
  });
});

// UPDATE
const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await updateAnnouncementService({
    announcementId: req.params.id,
    data: req.body,
    user: req.user,
  });

  return res.status(200).json({
    success: true,
    message: "Announcement updated successfully.",
    data: announcement,
  });
});

// DELETE
const deleteAnnouncement = asyncHandler(async (req, res) => {
  await deleteAnnouncementService({
    announcementId: req.params.id,
    user: req.user,
  });

  return res.status(200).json({
    success: true,
    message: "Announcement deleted successfully.",
  });
});

// UPDATE STATUS
const updateAnnouncementStatus = asyncHandler(async (req, res) => {
  const announcement = await updateAnnouncementStatusService({
    announcementId: req.params.id,
    status: req.body?.status,
    publishAt: req.body?.publishAt,
    user: req.user,
  });

  return res.status(200).json({
    success: true,
    message: "Announcement status updated successfully.",
    data: announcement,
  });
});

module.exports = {
  createAnnouncement,
  getAnnouncements,
  getInbox,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  updateAnnouncementStatus,
};


// const asyncHandler = require("../middleware/asyncHandler");

// const {
//   createAnnouncementService,
//   getAnnouncementsService,
//   getAnnouncementByIdService,
//   updateAnnouncementService,
//   deleteAnnouncementService,
//   updateAnnouncementStatusService,
// } = require("../services/announcementService");

// // =====================================================
// // CREATE
// // =====================================================

// const createAnnouncement = asyncHandler(async (req, res) => {
//   const announcement = await createAnnouncementService({
//     data: req.body,
//     user: req.user,
//   });

//   return res.status(201).json({
//     success: true,
//     message: "Announcement created successfully.",
//     data: announcement,
//   });
// });

// // =====================================================
// // GET ALL
// // =====================================================

// const getAnnouncements = asyncHandler(async (req, res) => {
//   const announcements = await getAnnouncementsService(req.user);

//   return res.status(200).json({
//     success: true,
//     message: "Announcements fetched successfully.",
//     data: announcements,
//   });
// });

// // =====================================================
// // GET SINGLE
// // =====================================================

// const getAnnouncementById = asyncHandler(async (req, res) => {
//   const announcement = await getAnnouncementByIdService({
//     announcementId: req.params.id,
//     user: req.user,
//   });

//   return res.status(200).json({
//     success: true,
//     message: "Announcement fetched successfully.",
//     data: announcement,
//   });
// });

// // =====================================================
// // UPDATE
// // =====================================================

// const updateAnnouncement = asyncHandler(async (req, res) => {
//   const announcement = await updateAnnouncementService({
//     announcementId: req.params.id,
//     data: req.body,
//     user: req.user,
//   });

//   return res.status(200).json({
//     success: true,
//     message: "Announcement updated successfully.",
//     data: announcement,
//   });
// });

// // =====================================================
// // DELETE
// // =====================================================

// const deleteAnnouncement = asyncHandler(async (req, res) => {
//   await deleteAnnouncementService({
//     announcementId: req.params.id,
//     user: req.user,
//   });

//   return res.status(200).json({
//     success: true,
//     message: "Announcement deleted successfully.",
//   });
// });

// // =====================================================
// // UPDATE STATUS
// // =====================================================

// const updateAnnouncementStatus = asyncHandler(async (req, res) => {
//   const announcement = await updateAnnouncementStatusService({
//     announcementId: req.params.id,
//     status: req.body.status,
//     user: req.user,
//   });

//   return res.status(200).json({
//     success: true,
//     message: "Announcement status updated successfully.",
//     data: announcement,
//   });
// });

// module.exports = {
//   createAnnouncement,
//   getAnnouncements,
//   getAnnouncementById,
//   updateAnnouncement,
//   deleteAnnouncement,
//   updateAnnouncementStatus,
// };