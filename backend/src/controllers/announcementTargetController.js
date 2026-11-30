const asyncHandler = require("../middleware/asyncHandler");

const {
  listTargetSchoolsService,
  listTargetClassesService,
  listTargetSubjectsService,
  searchTargetUsersService,
} = require("../services/announcementTargetService");

const listTargetSchools = asyncHandler(async (req, res) => {
  const data = await listTargetSchoolsService(req.user);

  return res.status(200).json({ success: true, data });
});

const listTargetClasses = asyncHandler(async (req, res) => {
  const data = await listTargetClassesService(req.user, req.query);

  return res.status(200).json({ success: true, data });
});

const listTargetSubjects = asyncHandler(async (req, res) => {
  const data = await listTargetSubjectsService(req.user, req.query);

  return res.status(200).json({ success: true, data });
});

const searchTargetUsers = asyncHandler(async (req, res) => {
  const data = await searchTargetUsersService(req.user, req.query);

  return res.status(200).json({ success: true, data });
});

module.exports = {
  listTargetSchools,
  listTargetClasses,
  listTargetSubjects,
  searchTargetUsers,
};