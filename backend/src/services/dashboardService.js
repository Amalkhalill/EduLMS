const ClassSubject = require("../models/ClassSubject");
const AppError = require("../utils/AppError");
const User = require("../models/User");
const School = require("../models/School");
const Class = require("../models/Class");
const { Op } = require("sequelize");
const { sequelize } = require("../config/database");

// =====================================================
// GET DASHBOARD DATA
// =====================================================

const getDashboardService = async (currentUser) => {
  // ===================================================
  // SUPER ADMIN
  // ===================================================


  if (currentUser.role === "super_admin") {
    const [
      totalSchools,
      activeSchools,
      inactiveSchools,
      totalAdmins,
      totalTeachers,
      totalStudents,
    ] = await Promise.all([
      School.count(),
      School.count({ where: { status: "active" } }),
      School.count({ where: { status: "inactive" } }),
      User.count({ where: { role: "admin" } }),
      User.count({ where: { role: "teacher" } }),
      User.count({ where: { role: "student" } }),
    ]);

    return {
      role: "super_admin",
      title: "Super Admin Dashboard",
      stats: {
        totalSchools,
        activeSchools,
        inactiveSchools,
        totalAdmins,
        totalTeachers,
        totalStudents,
      },
    };
  }


  // if (currentUser.role === "super_admin") {
  //   const [
  //     totalSchools,
  //     activeSchools,
  //     inactiveSchools,
  //     totalAdmins,
  //     totalTeachers,
  //     totalStudents,
  //   ] = await Promise.all([
  //     School.count(),
  //     School.count({ where: { status: "active" } }),
  //     School.count({ where: { status: "inactive" } }),
  //     User.count({ where: { role: "admin" } }),
  //     User.count({ where: { role: "teacher" } }),
  //     User.count({ where: { role: "student" } }),
  //   ]);

  //   return {
  //     role: "super_admin",
  //     title: "Super Admin Dashboard",
  //     stats: {
  //       totalSchools,
  //       activeSchools,
  //       inactiveSchools,
  //       totalAdmins,
  //       totalTeachers,
  //       totalStudents,
  //     },
  //   };
  // }

  // ===================================================
  // ADMIN
  // ===================================================

  if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new Error("Admin is not assigned to a school.");
    }

    const schoolId = currentUser.schoolId;

    const [
      totalTeachers,
      totalStudents,
      activeUsers,
      inactiveUsers,
    ] = await Promise.all([
      User.count({
        where: { schoolId, role: "teacher" },
      }),
      User.count({
        where: { schoolId, role: "student" },
      }),
      User.count({
        where: { schoolId, isActive: true },
      }),
      User.count({
        where: { schoolId, isActive: false },
      }),
    ]);

    return {
      role: "admin",
      title: "Admin Dashboard",
      stats: {
        totalTeachers,
        totalStudents,
        activeUsers,
        inactiveUsers,
      },
    };
  }

  // ===================================================
  // TEACHER
  // ===================================================

  if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new Error("Teacher is not assigned to a school.");
    }

        const assignments = await ClassSubject.findAll({
      where: { teacherId: currentUser.id, status: "active" },
      attributes: ["classId"],
    });

    const assignedClassIds = [...new Set(assignments.map((a) => a.classId))];

    const teacherClasses = assignedClassIds.length
      ? await Class.findAll({
          where: {
            id: { [Op.in]: assignedClassIds },
            schoolId: currentUser.schoolId,
            status: "active",
          },
          order: [["createdAt", "DESC"]],
        })
      : [];

    if (teacherClasses.length === 0) {
      throw new AppError(
        "Teacher is not assigned to any class or subject.",
        400,
        "CLASS_NOT_ASSIGNED"
      );
    }

    const classIds = teacherClasses.map(
      (teacherClass) => teacherClass.id
    );

    const [
      totalStudents,
      activeStudents,
      inactiveStudents,
    ] = await Promise.all([
      User.count({
        where: {
          schoolId: currentUser.schoolId,
          classId: { [Op.in]: classIds },
          role: "student",
        },
      }),
      User.count({
        where: {
          schoolId: currentUser.schoolId,
          classId: { [Op.in]: classIds },
          role: "student",
          isActive: true,
        },
      }),
      User.count({
        where: {
          schoolId: currentUser.schoolId,
          classId: { [Op.in]: classIds },
          role: "student",
          isActive: false,
        },
      }),
    ]);

    return {
      role: "teacher",
      title: "Teacher Dashboard",
      stats: {
        totalClasses: teacherClasses.length,
        totalStudents,
        activeStudents,
        inactiveStudents,
      },
      classes: teacherClasses.map((teacherClass) => ({
        id: teacherClass.id,
        name: teacherClass.name,
        code: teacherClass.code,
      })),
    };
  }

  // ===================================================
  // STUDENT
  // ===================================================

  if (currentUser.role === "student") {
    const user = await User.findByPk(currentUser.id, {
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "role",
        "schoolId",
        "isActive",
      ],
    });

    if (!user) {
      throw new Error("User not found.");
    }

    return {
      role: "student",
      title: "Student Dashboard",
      profile: user,
    };
  }

  // ===================================================
  // INVALID ROLE
  // ===================================================

  throw new Error("Invalid user role.");
};

// =====================================================
// GET RECENT SCHOOLS
// =====================================================

const getRecentSchoolsService = async () => {
  const schools = await School.findAll({
    order: [["createdAt", "DESC"]],
    limit: 5,
    include: [
      {
        model: User,
        as: "users",
        attributes: ["id", "firstName", "lastName", "role"],
      },
    ],
  });

  return schools.map((school) => {
    const admin = school.users.find(
      (user) => user.role === "admin"
    );

    const students = school.users.filter(
      (user) => user.role === "student"
    ).length;

    return {
      id: school.id,
      name: school.name,
      admin: admin
        ? `${admin.firstName} ${admin.lastName}`
        : "No Admin",
      students,
      status: school.status,
      createdAt: school.createdAt,
    };
  });
};

module.exports = {
  getDashboardService,
  getRecentSchoolsService,
};
