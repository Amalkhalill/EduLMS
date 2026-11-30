// =====================================================
// PROJECT GROUP SERVICE
// =====================================================
// Groups for group projects. A group belongs to one class
// subject and can be reused for several projects.
//
// Rules:
//  - A student can be in only ONE active group per class
//    subject.
//  - Members must be active students enrolled in the subject.
//  - Once a group has submitted work, its MEMBERS are frozen
//    (so individual grading stays fair). Create a new group
//    instead. Name and leader can still change.
//  - A group used by a published / scheduled assessment cannot
//    be deactivated, and its size must stay inside the
//    assessment's min / max group size.
// =====================================================

const { Op } = require("sequelize");

const { sequelize } = require("../config/database");

const {
  ProjectGroup,
  ProjectGroupMember,
  AssessmentTarget,
  Assessment,
  AssessmentSubmission,
  ClassSubject,
  Class,
  Subject,
  User,
} = require("../models");

const AppError = require("../utils/AppError");
const access = require("../utils/assessmentAccess");
const notifier = require("../utils/assessmentNotifier");

const LIVE_STATUSES = ["published", "scheduled"];

const userAttributes = ["id", "firstName", "lastName", "email"];

// =====================================================
// HELPERS
// =====================================================

const canManageGroup = (currentUser, group, classSubject) => {
  if (currentUser.role === "super_admin") return true;

  if (
    !currentUser.schoolId ||
    String(currentUser.schoolId) !== String(group.schoolId)
  ) {
    return false;
  }

  if (currentUser.role === "admin") return true;

  if (currentUser.role === "teacher") {
    return (
      !!classSubject &&
      classSubject.status === "active" &&
      String(classSubject.teacherId) === String(currentUser.id)
    );
  }

  return false;
};

const loadGroupForManager = async (currentUser, groupId) => {
  if (!access.MANAGER_ROLES.includes(currentUser.role)) {
    throw new AppError("Access denied.", 403, "ACCESS_DENIED");
  }

  const group = await ProjectGroup.findByPk(groupId);

  if (!group) {
    throw new AppError("Group not found.", 404, "GROUP_NOT_FOUND");
  }

  const classSubject = await ClassSubject.findByPk(group.classSubjectId, {
    attributes: ["id", "classId", "subjectId", "teacherId", "status"],
  });

  if (!canManageGroup(currentUser, group, classSubject)) {
    throw new AppError(
      "You do not have permission to manage this group.",
      403,
      "FORBIDDEN"
    );
  }

  return { group, classSubject };
};
const groupInclude = ({ includeEmail }) => {
  const attrs = includeEmail
    ? userAttributes
    : ["id", "firstName", "lastName"];

  return [
    {
      model: ClassSubject,
      as: "classSubject",
      attributes: ["id", "classId", "subjectId"],
      include: [
        { model: Class, as: "class", attributes: ["id", "name", "code"] },
        { model: Subject, as: "subject", attributes: ["id", "name", "code"] },
      ],
    },
    { model: User, as: "leader", attributes: attrs },
    {
      model: ProjectGroupMember,
      as: "members",
      required: false,
      separate: true,
      where: { status: "active" },
      order: [["joinedAt", "ASC"]],
      include: [{ model: User, as: "student", attributes: attrs }],
    },
  ];
};

const buildGroupDetail = (groupId, { includeEmail = true } = {}) =>
  ProjectGroup.findByPk(groupId, { include: groupInclude({ includeEmail }) });

const buildGroupList = (where, { includeEmail = true, limit = 200 } = {}) =>
  ProjectGroup.findAll({
    where,
    include: groupInclude({ includeEmail }),
    order: [["createdAt", "DESC"]],
    limit,
  });

// const buildGroupDetail = (groupId) =>
//   ProjectGroup.findByPk(groupId, {
//     include: [
//       {
//         model: ClassSubject,
//         as: "classSubject",
//         attributes: ["id", "classId", "subjectId"],
//         include: [
//           { model: Class, as: "class", attributes: ["id", "name", "code"] },
//           { model: Subject, as: "subject", attributes: ["id", "name", "code"] },
//         ],
//       },
//       { model: User, as: "leader", attributes: userAttributes },
//       {
//         model: ProjectGroupMember,
//         as: "members",
//         required: false,
//         where: { status: "active" },
//         include: [
//           { model: User, as: "student", attributes: userAttributes },
//         ],
//       },
//     ],
//     order: [[{ model: ProjectGroupMember, as: "members" }, "joinedAt", "ASC"]],
//   });

const getActiveMemberIds = async (groupId, transaction = null) => {
  const rows = await ProjectGroupMember.findAll({
    where: { groupId, status: "active" },
    attributes: ["studentId"],
    transaction,
  });

  return rows.map((row) => String(row.studentId));
};

// A student may be in only one active group per class subject.
const assertNotInOtherGroup = async (
  studentIds,
  classSubjectId,
  excludeGroupId = null
) => {
  if (studentIds.length === 0) return;

  const groupWhere = { classSubjectId, status: "active" };

  if (excludeGroupId) {
    groupWhere.id = { [Op.ne]: excludeGroupId };
  }

  const rows = await ProjectGroupMember.findAll({
    where: { studentId: { [Op.in]: studentIds }, status: "active" },
    attributes: ["studentId", "groupId"],
    include: [
      {
        model: ProjectGroup,
        as: "group",
        required: true,
        attributes: ["id"],
        where: groupWhere,
      },
    ],
  });

  const busy = new Set(rows.map((row) => String(row.studentId)));

  if (busy.size > 0) {
    throw new AppError(
      `${busy.size} selected student(s) already belong to another active group in this subject.`,
      409,
      "STUDENT_ALREADY_IN_GROUP"
    );
  }
};

// Live assessments that use this group
const getLiveAssessmentsOfGroup = async (groupId) => {
  const targets = await AssessmentTarget.findAll({
    where: { groupId },
    attributes: ["assessmentId"],
  });

  if (targets.length === 0) return [];

  return Assessment.findAll({
    where: {
      id: { [Op.in]: targets.map((t) => t.assessmentId) },
      status: { [Op.in]: LIVE_STATUSES },
    },
    attributes: ["id", "title", "groupMinSize", "groupMaxSize"],
  });
};

const assertSizeFitsLiveAssessments = async (groupId, newSize) => {
  const assessments = await getLiveAssessmentsOfGroup(groupId);

  for (const assessment of assessments) {
    if (newSize < 1) {
      throw new AppError(
        `This group is used by "${assessment.title}" and must keep at least one member.`,
        409,
        "GROUP_IN_USE"
      );
    }

    if (assessment.groupMinSize && newSize < assessment.groupMinSize) {
      throw new AppError(
        `"${assessment.title}" needs at least ${assessment.groupMinSize} members per group.`,
        409,
        "GROUP_TOO_SMALL"
      );
    }

    if (assessment.groupMaxSize && newSize > assessment.groupMaxSize) {
      throw new AppError(
        `"${assessment.title}" allows at most ${assessment.groupMaxSize} members per group.`,
        409,
        "GROUP_TOO_LARGE"
      );
    }
  }
};

const assertMembersNotFrozen = async (groupId) => {
  const count = await AssessmentSubmission.count({ where: { groupId } });

  if (count > 0) {
    throw new AppError(
      "This group has already submitted work, so its members cannot be changed. Create a new group instead.",
      409,
      "GROUP_HAS_SUBMISSIONS"
    );
  }
};

const assertNameFree = async (classSubjectId, name, excludeGroupId = null) => {
  const where = { classSubjectId, name };

  if (excludeGroupId) {
    where.id = { [Op.ne]: excludeGroupId };
  }

  const existing = await ProjectGroup.findOne({ where, attributes: ["id"] });

  if (existing) {
    throw new AppError(
      "A group with this name already exists in this subject.",
      409,
      "GROUP_NAME_EXISTS"
    );
  }
};

// =====================================================
// CREATE
// =====================================================

const createGroupService = async (currentUser, data) => {
  const { classSubject, schoolId } =
    await access.loadClassSubjectForManager(
      currentUser,
      data.classSubjectId,
      { schoolId: data.schoolId }
    );

  const studentIds = await access.assertStudentsEnrolled(
    data.studentIds,
    classSubject,
    schoolId
  );

  await assertNameFree(classSubject.id, data.name);
  await assertNotInOtherGroup(studentIds, classSubject.id);

  const leaderId = data.leaderId || null;

  const group = await sequelize.transaction(async (transaction) => {
    const created = await ProjectGroup.create(
      {
        schoolId,
        classSubjectId: classSubject.id,
        name: data.name,
        leaderId,
        createdBy: currentUser.id,
        status: "active",
      },
      { transaction }
    );

    await ProjectGroupMember.bulkCreate(
      studentIds.map((studentId) => ({
        groupId: created.id,
        studentId,
        role: studentId === leaderId ? "leader" : "member",
        status: "active",
      })),
      { transaction }
    );

    return created;
  });

  await notifier.notifyGroupAssigned(group, studentIds);

  return buildGroupDetail(group.id);
};

// =====================================================
// UPDATE (name, status, leader)
// =====================================================

const updateGroupService = async (currentUser, groupId, data) => {
  const { group } = await loadGroupForManager(currentUser, groupId);

  const changes = {};

  if (data.name !== undefined && data.name !== group.name) {
    await assertNameFree(group.classSubjectId, data.name, group.id);
    changes.name = data.name;
  }

  if (data.status !== undefined && data.status !== group.status) {
    if (data.status === "inactive") {
      const live = await getLiveAssessmentsOfGroup(group.id);

      if (live.length > 0) {
        throw new AppError(
          `This group is used by "${live[0].title}" and cannot be deactivated.`,
          409,
          "GROUP_IN_USE"
        );
      }
    } else {
      // Re-activating: members must not be in another active group now
      const memberIds = await getActiveMemberIds(group.id);

      await assertNotInOtherGroup(memberIds, group.classSubjectId, group.id);
    }

    changes.status = data.status;
  }

  let newLeaderId;

  if (data.leaderId !== undefined) {
    newLeaderId = data.leaderId;

    if (newLeaderId !== null) {
      const memberIds = await getActiveMemberIds(group.id);

      if (!memberIds.includes(String(newLeaderId))) {
        throw new AppError(
          "The leader must be an active member of the group.",
          400,
          "LEADER_NOT_MEMBER"
        );
      }
    }

    changes.leaderId = newLeaderId;
  }

  if (Object.keys(changes).length === 0) {
    return buildGroupDetail(group.id);
  }

  await sequelize.transaction(async (transaction) => {
    await group.update(changes, { transaction });

    if (newLeaderId !== undefined) {
      await ProjectGroupMember.update(
        { role: "member" },
        { where: { groupId: group.id, role: "leader" }, transaction }
      );

      if (newLeaderId !== null) {
        await ProjectGroupMember.update(
          { role: "leader" },
          {
            where: {
              groupId: group.id,
              studentId: newLeaderId,
              status: "active",
            },
            transaction,
          }
        );
      }
    }
  });

  return buildGroupDetail(group.id);
};

// =====================================================
// ADD MEMBERS
// =====================================================

const addGroupMembersService = async (currentUser, groupId, data) => {
  const { group, classSubject } = await loadGroupForManager(
    currentUser,
    groupId
  );

  if (group.status !== "active") {
    throw new AppError(
      "Members cannot be added to an inactive group.",
      409,
      "GROUP_INACTIVE"
    );
  }

  await assertMembersNotFrozen(group.id);

  const requested = await access.assertStudentsEnrolled(
    data.studentIds,
    classSubject,
    group.schoolId
  );

  const current = await getActiveMemberIds(group.id);
  const newIds = requested.filter((id) => !current.includes(id));

  if (newIds.length === 0) {
    throw new AppError(
      "All selected students are already members of this group.",
      400,
      "NOTHING_TO_ADD"
    );
  }

  await assertNotInOtherGroup(newIds, group.classSubjectId, group.id);
  await assertSizeFitsLiveAssessments(group.id, current.length + newIds.length);

  await sequelize.transaction(async (transaction) => {
    for (const studentId of newIds) {
      const old = await ProjectGroupMember.findOne({
        where: { groupId: group.id, studentId },
        transaction,
      });

      if (old) {
        await old.update(
          {
            status: "active",
            role: "member",
            joinedAt: new Date(),
            removedAt: null,
          },
          { transaction }
        );
      } else {
        await ProjectGroupMember.create(
          { groupId: group.id, studentId, role: "member", status: "active" },
          { transaction }
        );
      }
    }
  });

  await notifier.notifyGroupAssigned(group, newIds);

  return buildGroupDetail(group.id);
};

// =====================================================
// REMOVE A MEMBER
// =====================================================

const removeGroupMemberService = async (currentUser, groupId, studentId) => {
  const { group } = await loadGroupForManager(currentUser, groupId);

  await assertMembersNotFrozen(group.id);

  const member = await ProjectGroupMember.findOne({
    where: { groupId: group.id, studentId, status: "active" },
  });

  if (!member) {
    throw new AppError(
      "This student is not an active member of the group.",
      404,
      "MEMBER_NOT_FOUND"
    );
  }

  const current = await getActiveMemberIds(group.id);

  await assertSizeFitsLiveAssessments(group.id, current.length - 1);

  await sequelize.transaction(async (transaction) => {
    await member.update(
      { status: "removed", role: "member", removedAt: new Date() },
      { transaction }
    );

    if (group.leaderId && String(group.leaderId) === String(studentId)) {
      await group.update({ leaderId: null }, { transaction });
    }
  });

  return buildGroupDetail(group.id);
};

// =====================================================
// LIST / GET
// =====================================================

const listGroupsService = async (currentUser, query = {}) => {
  if (currentUser.role === "student") {
    const memberships = await ProjectGroupMember.findAll({
      where: { studentId: currentUser.id, status: "active" },
      attributes: ["groupId"],
    });

    const ids = memberships.map((row) => row.groupId);

    if (ids.length === 0) return [];

    // const groups = await ProjectGroup.findAll({
    //   where: { id: { [Op.in]: ids }, status: "active" },
    //   attributes: ["id"],
    // });

    // return Promise.all(groups.map((group) => buildGroupDetail(group.id)));
    return buildGroupList(
      { id: { [Op.in]: ids }, status: "active" },
      { includeEmail: false }
    );
  }

  if (!access.MANAGER_ROLES.includes(currentUser.role)) {
    throw new AppError("Access denied.", 403, "ACCESS_DENIED");
  }

  const where = {};

  if (currentUser.role === "super_admin") {
    if (query.schoolId) where.schoolId = query.schoolId;
  } else {
    if (!currentUser.schoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    where.schoolId = currentUser.schoolId;
  }

  if (currentUser.role === "teacher") {
    const mine = await ClassSubject.findAll({
      where: { teacherId: currentUser.id, status: "active" },
      attributes: ["id"],
    });

    const ids = mine.map((item) => item.id);

    if (ids.length === 0) return [];

    if (query.classSubjectId) {
      if (!ids.includes(query.classSubjectId)) return [];

      where.classSubjectId = query.classSubjectId;
    } else {
      where.classSubjectId = { [Op.in]: ids };
    }
  } else if (query.classSubjectId) {
    where.classSubjectId = query.classSubjectId;
  }

  if (query.status) where.status = query.status;

  // const groups = await ProjectGroup.findAll({
  //   where,
  //   attributes: ["id"],
  //   order: [["createdAt", "DESC"]],
  //   limit: 200,
  // });

  // return Promise.all(groups.map((group) => buildGroupDetail(group.id)));
  return buildGroupList(where, { includeEmail: true });
};

const getGroupByIdService = async (currentUser, groupId) => {
  if (currentUser.role === "student") {
    const membership = await ProjectGroupMember.findOne({
      where: { groupId, studentId: currentUser.id, status: "active" },
      attributes: ["id"],
    });

    if (!membership) {
      throw new AppError("Group not found.", 404, "GROUP_NOT_FOUND");
    }

    return buildGroupDetail(groupId, { includeEmail: false });
  }

  const { group } = await loadGroupForManager(currentUser, groupId);

  return buildGroupDetail(group.id);
};

module.exports = {
  createGroupService,
  updateGroupService,
  addGroupMembersService,
  removeGroupMemberService,
  listGroupsService,
  getGroupByIdService,
};