"use strict";

const { Op } = require("sequelize");

const {
  User,
  School,
  Class,
  ClassSubject,
  Subject,
  StudentSubject,
} = require("../models");

const AppError = require("../utils/AppError");

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const NO_MATCH_ID = "00000000-0000-0000-0000-000000000000";

const isUuid = (value) =>
  typeof value === "string" && UUID_REGEX.test(value);

const assertHasSchool = (user) => {
  if (!user.schoolId) {
    throw new AppError(
      "You are not assigned to a school.",
      403,
      "SCHOOL_NOT_ASSIGNED"
    );
  }
};

// =====================================================
// TEACHER SCOPE
// =====================================================
// classIds   = jin classes ka wo class teacher hai
// subjectIds = jo ClassSubjects wo parhata hai
// studentIds = un subjects mein enrolled students

const getTeacherScope = async (user) => {
  assertHasSchool(user);

  const [classRows, subjectRows] = await Promise.all([
    Class.findAll({
      where: { teacherId: user.id, schoolId: user.schoolId , status: "active"},
      attributes: ["id"],
    }),
    ClassSubject.findAll({
      where: { teacherId: user.id, status: "active" },
      attributes: ["id", "classId"],
      include: [
        {
          model: Class,
          as: "class",
          attributes: [],
          required: true,
          where: { schoolId: user.schoolId },
        },
      ],
    }),
  ]);

  const classIds = classRows.map((row) => row.id);
  const subjectIds = subjectRows.map((row) => row.id);

  const enrolled = subjectIds.length
    ? await StudentSubject.findAll({
        where: {
          classSubjectId: { [Op.in]: subjectIds },
          status: "active",
        },
        attributes: ["studentId"],
      })
    : [];

  const studentIds = [
    ...new Set(enrolled.map((row) => row.studentId)),
  ];

  return { classIds, subjectIds, studentIds };
};

// Teacher ke students: subject mein enrolled YA uski class ke.
const teacherStudentCondition = (scope) => {
  const conditions = [];

  if (scope.studentIds.length) {
    conditions.push({ id: { [Op.in]: scope.studentIds } });
  }

  if (scope.classIds.length) {
    conditions.push({ classId: { [Op.in]: scope.classIds } });
  }

  if (conditions.length === 0) {
    return { id: NO_MATCH_ID };
  }

  return { [Op.or]: conditions };
};

// =====================================================
// WHICH SCHOOL IS THE REQUEST ABOUT?
// =====================================================

const resolveScopeSchoolId = async (user, requestedSchoolId) => {
  if (user.role === "super_admin") {
    if (!isUuid(requestedSchoolId)) {
      throw new AppError(
        "Select a school first.",
        400,
        "SCHOOL_REQUIRED"
      );
    }

    const school = await School.findByPk(requestedSchoolId, {
      attributes: ["id"],
    });

    if (!school) {
      throw new AppError(
        "School not found.",
        404,
        "SCHOOL_NOT_FOUND"
      );
    }

    return school.id;
  }

  assertHasSchool(user);

  return user.schoolId;
};

// =====================================================
// SCHOOLS (sirf Super Admin)
// =====================================================

const listTargetSchoolsService = async (user) => {
  if (user.role !== "super_admin") {
    throw new AppError("Access denied.", 403, "ACCESS_DENIED");
  }

  return School.findAll({
    attributes: ["id", "name", "code", "status"],
    order: [["name", "ASC"]],
  });
};

// =====================================================
// CLASSES
// =====================================================

const listTargetClassesService = async (user, query = {}) => {
  const schoolId = await resolveScopeSchoolId(user, query.schoolId);

  const where = { schoolId };

  if (user.role === "teacher") {
    const scope = await getTeacherScope(user);

    if (scope.classIds.length === 0) return [];

    where.id = { [Op.in]: scope.classIds };
  }

  return Class.findAll({
    where,
    attributes: ["id", "name", "code"],
    order: [["name", "ASC"]],
  });
};

// =====================================================
// SUBJECTS (ClassSubject = subject + class)
// =====================================================

const listTargetSubjectsService = async (user, query = {}) => {
  const schoolId = await resolveScopeSchoolId(user, query.schoolId);

  const where = { status: "active" };

  if (user.role === "teacher") {
    where.teacherId = user.id;
  }

  if (isUuid(query.classId)) {
    where.classId = query.classId;
  }

  const rows = await ClassSubject.findAll({
    where,
    attributes: ["id", "classId"],
    include: [
      {
        model: Class,
        as: "class",
        attributes: ["id", "name"],
        required: true,
        where: { schoolId },
      },
      {
        model: Subject,
        as: "subject",
        attributes: ["id", "name"],
      },
      {
        model: User,
        as: "teacher",
        attributes: ["id", "firstName", "lastName"],
      },
    ],
  });

  return rows
    .map((row) => {
      const subjectName = row.subject?.name || "Subject";
      const className = row.class?.name || "Class";

      return {
        id: row.id,
        classId: row.classId,
        className,
        subjectName,
        teacherName: row.teacher
          ? `${row.teacher.firstName} ${row.teacher.lastName}`.trim()
          : "",
        label: `${subjectName} · ${className}`,
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
};

// =====================================================
// USER SEARCH (individual)
// =====================================================

const escapeLike = (value) => value.replace(/[\\%_]/g, "\\$&");

const searchTargetUsersService = async (user, query = {}) => {
  const search =
    typeof query.search === "string" ? query.search.trim() : "";

  if (search.length < 2) return [];

  const schoolId = await resolveScopeSchoolId(user, query.schoolId);

  let allowedRoles = ["admin", "teacher", "student"];

  if (["admin", "teacher", "student"].includes(query.role)) {
    allowedRoles = [query.role];
  }

  const conditions = [
    { isActive: true },
    { schoolId },
    { id: { [Op.ne]: user.id } },
  ];

  if (user.role === "teacher") {
    const scope = await getTeacherScope(user);

    allowedRoles = allowedRoles.filter((role) => role === "student");

    conditions.push(teacherStudentCondition(scope));
  }

  if (allowedRoles.length === 0) return [];

  conditions.push({ role: { [Op.in]: allowedRoles } });

  // Har lafz (max 4) naam ya email mein milna chahiye.
  search
    .split(/\s+/)
    .slice(0, 4)
    .forEach((term) => {
      const pattern = `%${escapeLike(term)}%`;

      conditions.push({
        [Op.or]: [
          { firstName: { [Op.iLike]: pattern } },
          { lastName: { [Op.iLike]: pattern } },
          { email: { [Op.iLike]: pattern } },
        ],
      });
    });

  const users = await User.findAll({
    where: { [Op.and]: conditions },
    attributes: ["id", "firstName", "lastName", "email", "role"],
    include: [
      {
        model: Class,
        as: "class",
        attributes: ["id", "name"],
        required: false,
      },
    ],
    order: [
      ["firstName", "ASC"],
      ["lastName", "ASC"],
    ],
    limit: 20,
  });

  return users.map((item) => ({
    id: item.id,
    name: `${item.firstName} ${item.lastName}`.trim(),
    email: item.email,
    role: item.role,
    className: item.class?.name || "",
  }));
};

module.exports = {
  isUuid,
  getTeacherScope,
  teacherStudentCondition,
  listTargetSchoolsService,
  listTargetClassesService,
  listTargetSubjectsService,
  searchTargetUsersService,
};