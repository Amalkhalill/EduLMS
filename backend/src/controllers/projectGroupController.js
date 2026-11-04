const asyncHandler = require("../middleware/asyncHandler");

const {
  createGroupService,
  updateGroupService,
  addGroupMembersService,
  removeGroupMemberService,
  listGroupsService,
  getGroupByIdService,
} = require("../services/projectGroupService");

// =====================================================
// LIST GROUPS
// =====================================================
// Teachers / admins see the groups they manage.
// Students see only the groups they belong to.

const getGroups = asyncHandler(async (req, res) => {
  const groups = await listGroupsService(
    req.user,
    req.validated?.query || {}
  );

  return res.status(200).json({
    success: true,
    data: groups,
  });
});

// =====================================================
// GET ONE GROUP
// =====================================================

const getGroupById = asyncHandler(async (req, res) => {
  const group = await getGroupByIdService(req.user, req.params.id);

  return res.status(200).json({
    success: true,
    data: group,
  });
});

// =====================================================
// CREATE GROUP
// =====================================================

const createGroup = asyncHandler(async (req, res) => {
  const group = await createGroupService(req.user, req.body);

  return res.status(201).json({
    success: true,
    message: "Group created successfully.",
    data: group,
  });
});

// =====================================================
// UPDATE GROUP (name, status, leader)
// =====================================================

const updateGroup = asyncHandler(async (req, res) => {
  const group = await updateGroupService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Group updated successfully.",
    data: group,
  });
});

// =====================================================
// ADD MEMBERS
// =====================================================

const addGroupMembers = asyncHandler(async (req, res) => {
  const group = await addGroupMembersService(
    req.user,
    req.params.id,
    req.body
  );

  return res.status(200).json({
    success: true,
    message: "Members added successfully.",
    data: group,
  });
});

// =====================================================
// REMOVE A MEMBER
// =====================================================

const removeGroupMember = asyncHandler(async (req, res) => {
  const group = await removeGroupMemberService(
    req.user,
    req.params.id,
    req.params.studentId
  );

  return res.status(200).json({
    success: true,
    message: "Member removed successfully.",
    data: group,
  });
});

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getGroups,
  getGroupById,
  createGroup,
  updateGroup,
  addGroupMembers,
  removeGroupMember,
};