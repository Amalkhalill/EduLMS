const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const { validate, validateParams } = require("../validators/validationHelpers");

const {
  createGroupSchema,
  updateGroupSchema,
  addGroupMembersSchema,
  listGroupsQuerySchema,
} = require("../validators/assessmentValidators");

const {
  getGroups,
  getGroupById,
  createGroup,
  updateGroup,
  addGroupMembers,
  removeGroupMember,
} = require("../controllers/projectGroupController");

const router = express.Router();

const MANAGERS = ["super_admin", "admin", "teacher"];
const EVERYONE = ["super_admin", "admin", "teacher", "student"];

// =====================================================
// LIST GROUPS
// =====================================================
// Teachers / admins see the groups they manage.
// A student sees only the groups he belongs to.

router.get(
  "/",
  protect,
  authorize(...EVERYONE),
  validate(listGroupsQuerySchema, "query"),
  getGroups
);

// =====================================================
// CREATE GROUP
// =====================================================

router.post(
  "/",
  protect,
  authorize(...MANAGERS),
  validate(createGroupSchema),
  createGroup
);

// =====================================================
// ONE GROUP
// =====================================================

router.get(
  "/:id",
  protect,
  authorize(...EVERYONE),
  validateParams("id"),
  getGroupById
);

router.put(
  "/:id",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(updateGroupSchema),
  updateGroup
);

// =====================================================
// MEMBERS
// =====================================================

router.post(
  "/:id/members",
  protect,
  authorize(...MANAGERS),
  validateParams("id"),
  validate(addGroupMembersSchema),
  addGroupMembers
);

router.delete(
  "/:id/members/:studentId",
  protect,
  authorize(...MANAGERS),
  validateParams("id", "studentId"),
  removeGroupMember
);

module.exports = router;