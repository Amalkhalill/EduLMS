// =====================================================
// ASSESSMENT ACCESS HELPERS
// =====================================================
// Who can manage an assessment, and which students can
// see / attempt it. Every check is done on the server
// from database data, never from client-sent values.
// =====================================================

const { Op } = require("sequelize");

const {
  Assessment,
  AssessmentTarget,
  ClassSubject,
  Class,
  Subject,
  School,
  User,
  StudentSubject,
  ProjectGroup,
  ProjectGroupMember,
} = require("../models");

const AppError = require("./AppError");

const MANAGER_ROLES = ["super_admin", "admin", "teacher"];

const classSubjectInclude = [
  {
    model: Class,
    as: "class",
    attributes: ["id", "name", "code", "schoolId", "status"],
  },
  {
    model: Subject,
    as: "subject",
    attributes: ["id", "name", "code", "schoolId", "status"],
  },
];

const uniqueIds = (ids = []) => [...new Set(ids.map(String))];

// =====================================================
// LOAD CLASS SUBJECT FOR A MANAGER (create flow)
// =====================================================
// super_admin → must send schoolId and it must match
// admin       → only own school
// teacher     → only a ClassSubject assigned to them
// =====================================================

const loadClassSubjectForManager = async (
  currentUser,
  classSubjectId,
  { schoolId = null, requireActive = true } = {}
) => {
  if (!MANAGER_ROLES.includes(currentUser.role)) {
    throw new AppError(
      "You are not allowed to manage assessments.",
      403,
      "FORBIDDEN"
    );
  }

  if (!classSubjectId) {
    throw new AppError(
      "classSubjectId is required.",
      400,
      "CLASS_SUBJECT_REQUIRED"
    );
  }

  const classSubject = await ClassSubject.findByPk(classSubjectId, {
    include: classSubjectInclude,
  });

  if (!classSubject || !classSubject.class || !classSubject.subject) {
    throw new AppError(
      "Class subject not found.",
      404,
      "CLASS_SUBJECT_NOT_FOUND"
    );
  }

  const classSchoolId = classSubject.class.schoolId;

  if (currentUser.role === "super_admin") {
    if (!schoolId) {
      throw new AppError(
        "School is required.",
        400,
        "SCHOOL_REQUIRED"
      );
    }

    if (String(schoolId) !== String(classSchoolId)) {
      throw new AppError(
        "The selected class subject does not belong to the selected school.",
        400,
        "SCHOOL_MISMATCH"
      );
    }
  } else {
    if (!currentUser.schoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    if (String(currentUser.schoolId) !== String(classSchoolId)) {
      throw new AppError(
        "This class subject does not belong to your school.",
        403,
        "FORBIDDEN"
      );
    }

    if (
      currentUser.role === "teacher" &&
      String(classSubject.teacherId) !== String(currentUser.id)
    ) {
      throw new AppError(
        "You are not assigned to teach this class subject.",
        403,
        "FORBIDDEN"
      );
    }
  }

  if (String(classSubject.subject.schoolId) !== String(classSchoolId)) {
    throw new AppError(
      "Class and subject must belong to the same school.",
      400,
      "SCHOOL_MISMATCH"
    );
  }

  const school = await School.findByPk(classSchoolId, {
    attributes: ["id", "status"],
  });

  if (!school) {
    throw new AppError("School not found.", 404, "SCHOOL_NOT_FOUND");
  }

  if (requireActive) {
    if (school.status !== "active") {
      throw new AppError(
        "The school is not active.",
        400,
        "SCHOOL_INACTIVE"
      );
    }

    if (classSubject.status !== "active") {
      throw new AppError(
        "This class subject is not active.",
        400,
        "CLASS_SUBJECT_INACTIVE"
      );
    }

    if (classSubject.class.status !== "active") {
      throw new AppError(
        "The class is not active.",
        400,
        "CLASS_INACTIVE"
      );
    }

    if (classSubject.subject.status !== "active") {
      throw new AppError(
        "The subject is not active.",
        400,
        "SUBJECT_INACTIVE"
      );
    }
  }

  return { classSubject, schoolId: classSchoolId };
};

// =====================================================
// CAN THIS USER MANAGE THIS ASSESSMENT?
// =====================================================
// assessment.classSubject must be loaded.
// =====================================================

const canManageAssessment = (currentUser, assessment) => {
  if (currentUser.role === "super_admin") {
    return true;
  }

  if (
    !currentUser.schoolId ||
    String(currentUser.schoolId) !== String(assessment.schoolId)
  ) {
    return false;
  }

  if (currentUser.role === "admin") {
    return true;
  }

  if (currentUser.role === "teacher") {
  return (
    !!assessment.classSubject &&
    assessment.classSubject.status === "active" &&
    String(assessment.classSubject.teacherId) === String(currentUser.id)
  );
}

  return false;
};

// =====================================================
// LOAD ASSESSMENT FOR A MANAGER (edit / grade flow)
// =====================================================

const loadAssessmentForManager = async (
  currentUser,
  assessmentId,
  { include = [] } = {}
) => {
  if (!MANAGER_ROLES.includes(currentUser.role)) {
    throw new AppError(
      "You are not allowed to manage assessments.",
      403,
      "FORBIDDEN"
    );
  }

  const assessment = await Assessment.findByPk(assessmentId, {
    include: [
      {
        model: ClassSubject,
        as: "classSubject",
        include: classSubjectInclude,
      },
      ...include,
    ],
  });

  if (!assessment) {
    throw new AppError(
      "Assessment not found.",
      404,
      "ASSESSMENT_NOT_FOUND"
    );
  }

  if (!canManageAssessment(currentUser, assessment)) {
    throw new AppError(
      "You do not have permission to manage this assessment.",
      403,
      "FORBIDDEN"
    );
  }

  return assessment;
};

// =====================================================
// STUDENT ELIGIBILITY
// =====================================================
// A student may access an assessment only when:
//  - same school, active account
//  - belongs to the class of the ClassSubject
//  - has an ACTIVE StudentSubject enrollment
//  - is inside the audience (all / selected / group)
// Returns { eligible, reason, groupId }
// =====================================================

const getStudentEligibility = async (student, assessment) => {
  const no = (reason) => ({ eligible: false, reason, groupId: null });

  if (student.role !== "student") return no("NOT_A_STUDENT");
  if (!student.isActive) return no("STUDENT_INACTIVE");

  if (String(student.schoolId) !== String(assessment.schoolId)) {
    return no("SCHOOL_MISMATCH");
  }

  const classSubject =
    assessment.classSubject ||
    (await ClassSubject.findByPk(assessment.classSubjectId, {
      attributes: ["id", "classId", "status"],
    }));

  if (!classSubject || classSubject.status !== "active") {
    return no("CLASS_SUBJECT_INACTIVE");
  }

  if (String(student.classId) !== String(classSubject.classId)) {
    return no("CLASS_MISMATCH");
  }

  const enrollment = await StudentSubject.findOne({
    where: {
      studentId: student.id,
      classSubjectId: assessment.classSubjectId,
      status: "active",
    },
    attributes: ["id"],
  });

  if (!enrollment) return no("NOT_ENROLLED");

  if (assessment.audienceType === "class_subject") {
    return { eligible: true, reason: null, groupId: null };
  }

  if (assessment.audienceType === "students") {
    const target = await AssessmentTarget.findOne({
      where: {
        assessmentId: assessment.id,
        targetType: "student",
        studentId: student.id,
      },
      attributes: ["id"],
    });

    return target
      ? { eligible: true, reason: null, groupId: null }
      : no("NOT_TARGETED");
  }

  if (assessment.audienceType === "groups") {
    const targets = await AssessmentTarget.findAll({
      where: {
        assessmentId: assessment.id,
        targetType: "group",
      },
      attributes: ["groupId"],
    });

    const groupIds = targets.map((target) => target.groupId);

    if (groupIds.length === 0) return no("NOT_TARGETED");

    const membership = await ProjectGroupMember.findOne({
      where: {
        studentId: student.id,
        status: "active",
        groupId: { [Op.in]: groupIds },
      },
      include: [
        {
          model: ProjectGroup,
          as: "group",
          required: true,
          attributes: ["id"],
          where: { status: "active" },
        },
      ],
    });

    return membership
      ? {
          eligible: true,
          reason: null,
          groupId: membership.groupId,
        }
      : no("NOT_IN_TARGET_GROUP");
  }

  return no("UNKNOWN_AUDIENCE");
};

// Students get a plain 404 so they cannot learn
// which assessments exist for other classes.
const assertStudentCanAccess = async (student, assessment) => {
  const result = await getStudentEligibility(student, assessment);

  if (!result.eligible) {
    throw new AppError(
      "Assessment not found.",
      404,
      "ASSESSMENT_NOT_FOUND"
    );
  }

  return result;
};

// =====================================================
// ALL ELIGIBLE STUDENT IDS (notifications, results list)
// =====================================================

const getEligibleStudentIds = async (assessment) => {
  const classSubject =
    assessment.classSubject ||
    (await ClassSubject.findByPk(assessment.classSubjectId, {
      attributes: ["id", "classId"],
    }));

  if (!classSubject) return [];

  const enrollments = await StudentSubject.findAll({
    where: {
      classSubjectId: assessment.classSubjectId,
      status: "active",
    },
    attributes: ["studentId"],
    include: [
      {
        model: User,
        as: "student",
        required: true,
        attributes: ["id"],
        where: {
          role: "student",
          isActive: true,
          schoolId: assessment.schoolId,
          classId: classSubject.classId,
        },
      },
    ],
  });

  const enrolledIds = enrollments.map((row) => String(row.studentId));

  if (assessment.audienceType === "class_subject") {
    return enrolledIds;
  }

  if (assessment.audienceType === "students") {
    const targets = await AssessmentTarget.findAll({
      where: {
        assessmentId: assessment.id,
        targetType: "student",
      },
      attributes: ["studentId"],
    });

    const targetIds = new Set(
      targets.map((target) => String(target.studentId))
    );

    return enrolledIds.filter((id) => targetIds.has(id));
  }

  if (assessment.audienceType === "groups") {
    const targets = await AssessmentTarget.findAll({
      where: {
        assessmentId: assessment.id,
        targetType: "group",
      },
      attributes: ["groupId"],
    });

    const groupIds = targets.map((target) => target.groupId);

    if (groupIds.length === 0) return [];

    const members = await ProjectGroupMember.findAll({
      where: {
        groupId: { [Op.in]: groupIds },
        status: "active",
      },
      attributes: ["studentId"],
    });

    const memberIds = new Set(
      members.map((member) => String(member.studentId))
    );

    return enrolledIds.filter((id) => memberIds.has(id));
  }

  return [];
};

// =====================================================
// VALIDATE TARGETS BEFORE SAVING THEM
// =====================================================
// The caller must check that every id is a valid UUID
// (the request validator does this).
// =====================================================

const assertStudentsEnrolled = async (
  studentIds,
  classSubject,
  schoolId
) => {
  const ids = uniqueIds(studentIds);

  if (ids.length === 0) return [];

  const rows = await StudentSubject.findAll({
    where: {
      classSubjectId: classSubject.id,
      status: "active",
      studentId: { [Op.in]: ids },
    },
    attributes: ["studentId"],
    include: [
      {
        model: User,
        as: "student",
        required: true,
        attributes: ["id"],
        where: {
          role: "student",
          isActive: true,
          schoolId,
          classId: classSubject.classId,
        },
      },
    ],
  });

  const valid = new Set(rows.map((row) => String(row.studentId)));
  const invalid = ids.filter((id) => !valid.has(id));

  if (invalid.length > 0) {
    throw new AppError(
      "Some selected students are not active students enrolled in this subject.",
      400,
      "INVALID_STUDENTS"
    );
  }

  return ids;
};

const assertGroupsValid = async (groupIds, classSubjectId, schoolId) => {
  const ids = uniqueIds(groupIds);

  if (ids.length === 0) return [];

  const groups = await ProjectGroup.findAll({
    where: {
      id: { [Op.in]: ids },
      schoolId,
      classSubjectId,
      status: "active",
    },
    attributes: ["id"],
  });

  if (groups.length !== ids.length) {
    throw new AppError(
      "Some selected groups are invalid or do not belong to this class subject.",
      400,
      "INVALID_GROUPS"
    );
  }

  return ids;
};

module.exports = {
  MANAGER_ROLES,
  loadClassSubjectForManager,
  canManageAssessment,
  loadAssessmentForManager,
  getStudentEligibility,
  assertStudentCanAccess,
  getEligibleStudentIds,
  assertStudentsEnrolled,
  assertGroupsValid,
};