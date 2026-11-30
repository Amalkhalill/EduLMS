const { Op, fn, col } = require("sequelize");

const {
  User,
  School,
  Class,
  Subject,
  ClassSubject,
  StudentSubject,
  Assessment,
  AssessmentResult,
  AssessmentSubmission,
} = require("../models");

const AppError = require("../utils/AppError");
const { getTeacherAccess } = require("../utils/teacherAccess");
const { getMyGradesService } = require("./gradeService");
const { getAssessmentsService } = require("./assessmentService");

// Dashboard ka ek hissa fail ho to poora dashboard na tootay
const safely = (promise, fallback, label) =>
  promise.catch((error) => {
    console.error(`[DASHBOARD] ${label} failed:`, error.message);

    return fallback;
  });

// =====================================================
// GET DASHBOARD DATA
// =====================================================

const getDashboardService = async (currentUser) => {
  // ---------- SUPER ADMIN ----------
  if (currentUser.role === "super_admin") {
    const [
      totalSchools,
      activeSchools,
      inactiveSchools,
      pendingSchools,
      totalAdmins,
      totalTeachers,
      totalStudents,
    ] = await Promise.all([
      School.count(),
      School.count({ where: { status: "active" } }),
      School.count({ where: { status: "inactive" } }),
      School.count({ where: { status: "pending" } }),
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
        pendingSchools,
        totalAdmins,
        totalTeachers,
        totalStudents,
      },
    };
  }

  // ---------- ADMIN ----------
  if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const schoolId = currentUser.schoolId;

    const [
      totalTeachers,
      totalStudents,
      activeUsers,
      inactiveUsers,
      totalClasses,
      activeClasses,
      classesWithoutClassTeacher,
      totalSubjects,
    ] = await Promise.all([
      User.count({ where: { schoolId, role: "teacher" } }),
      User.count({ where: { schoolId, role: "student" } }),
      User.count({ where: { schoolId, isActive: true } }),
      User.count({ where: { schoolId, isActive: false } }),
      Class.count({ where: { schoolId } }),
      Class.count({ where: { schoolId, status: "active" } }),
      Class.count({
        where: { schoolId, status: "active", teacherId: null },
      }),
      Subject.count({ where: { schoolId, status: "active" } }),
    ]);

    return {
      role: "admin",
      title: "Admin Dashboard",
      stats: {
        totalTeachers,
        totalStudents,
        activeUsers,
        inactiveUsers,
        totalClasses,
        activeClasses,
        classesWithoutClassTeacher,
        totalSubjects,
      },
    };
  }

  // ---------- TEACHER ----------
  if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const access = await getTeacherAccess(currentUser);
    const classIds = access.viewClassIds;
    const classSubjectIds = access.classSubjectIds;

    const teacherClasses = classIds.length
      ? await Class.findAll({
          where: {
            id: { [Op.in]: classIds },
            schoolId: currentUser.schoolId,
            status: "active",
          },
          order: [["createdAt", "DESC"]],
        })
      : [];

    const countStudents = (extra = {}) =>
      classIds.length
        ? User.count({
            where: {
              schoolId: currentUser.schoolId,
              classId: { [Op.in]: classIds },
              role: "student",
              ...extra,
            },
          })
        : 0;

    const [
      totalStudents,
      activeStudents,
      inactiveStudents,
      pendingGrading,
      activeAssessments,
    ] = await Promise.all([
      countStudents(),
      countStudents({ isActive: true }),
      countStudents({ isActive: false }),

      // Current attempts jinhein abhi marks chahiye
      classSubjectIds.length
        ? AssessmentResult.count({
            distinct: true,
            col: "submissionId",
            where: { status: "pending" },
            include: [
              {
                model: Assessment,
                as: "assessment",
                attributes: [],
                required: true,
                where: { classSubjectId: { [Op.in]: classSubjectIds } },
              },
              {
                model: AssessmentSubmission,
                as: "submission",
                attributes: [],
                required: true,
                where: { status: "submitted" },
              },
            ],
          })
        : 0,

      classSubjectIds.length
        ? Assessment.count({
            where: {
              classSubjectId: { [Op.in]: classSubjectIds },
              status: "published",
            },
          })
        : 0,
    ]);

    return {
      role: "teacher",
      title: "Teacher Dashboard",
      stats: {
        totalClasses: teacherClasses.length,
        totalStudents,
        activeStudents,
        inactiveStudents,
        totalSubjects: classSubjectIds.length,
        pendingGrading,
        activeAssessments,
      },
      classes: teacherClasses.map((teacherClass) => ({
        id: teacherClass.id,
        name: teacherClass.name,
        code: teacherClass.code,
        isClassTeacher: access.homeroomClassIds.includes(teacherClass.id),
        teachesSubject: access.subjectClassIds.includes(teacherClass.id),
      })),
    };
  }

  // ---------- STUDENT ----------
  if (currentUser.role === "student") {
    const user = await User.findByPk(currentUser.id, {
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "role",
        "schoolId",
        "classId",
        "isActive",
      ],
    });

    if (!user) {
      throw new AppError("User not found.", 404, "USER_NOT_FOUND");
    }

    const [enrolledSubjects, grades, assessmentList] = await Promise.all([
      StudentSubject.count({
        where: { studentId: user.id, status: "active" },
        include: [
          {
            model: ClassSubject,
            as: "classSubject",
            attributes: [],
            required: true,
            where: { status: "active" },
          },
        ],
      }),
      safely(getMyGradesService(currentUser), [], "grades"),
      safely(
        getAssessmentsService(currentUser, { page: 1, limit: 50 }),
        { items: [] },
        "assessments"
      ),
    ]);

    const percentages = grades
      .map((item) => item.percentage)
      .filter((value) => value !== null);

    const averageGrade = percentages.length
      ? Math.round(
          (percentages.reduce((sum, value) => sum + value, 0) /
            percentages.length) *
            100
        ) / 100
      : null;

    // Jo abhi karna baqi hai: open/late aur submit nahi kiya (ya chal raha hai)
    const upcoming = (assessmentList.items || []).filter(
      (item) =>
        (item.windowState === "open" || item.windowState === "late") &&
        (!item.mySubmission || item.mySubmission.status === "in_progress")
    );

    return {
      role: "student",
      title: "Student Dashboard",
      profile: user,
      stats: {
        enrolledSubjects,
        pendingAssessments: upcoming.length,
        averageGrade,
      },
      upcomingAssessments: upcoming.slice(0, 5).map((item) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        dueAt: item.dueAt,
        windowState: item.windowState,
        inProgress: item.mySubmission?.status === "in_progress",
        subject: item.classSubject?.subject?.name || null,
      })),
    };
  }

  throw new AppError("Invalid user role.", 403, "FORBIDDEN");
};

// =====================================================
// RECENT SCHOOLS (sirf 5 schools, users ki ginti COUNT se)
// =====================================================

const getRecentSchoolsService = async () => {
  const schools = await School.findAll({
    order: [["createdAt", "DESC"]],
    limit: 5,
    attributes: ["id", "name", "status", "createdAt"],
  });

  if (schools.length === 0) return [];

  const schoolIds = schools.map((school) => school.id);

  const [admins, studentCounts] = await Promise.all([
    User.findAll({
      where: { schoolId: { [Op.in]: schoolIds }, role: "admin" },
      attributes: ["schoolId", "firstName", "lastName"],
    }),
    User.findAll({
      attributes: ["schoolId", [fn("COUNT", col("id")), "total"]],
      where: { schoolId: { [Op.in]: schoolIds }, role: "student" },
      group: ["schoolId"],
      raw: true,
    }),
  ]);

  const adminBySchool = new Map(
    admins.map((admin) => [String(admin.schoolId), admin])
  );

  const studentsBySchool = new Map(
    studentCounts.map((row) => [String(row.schoolId), Number(row.total)])
  );

  return schools.map((school) => {
    const admin = adminBySchool.get(String(school.id));

    return {
      id: school.id,
      name: school.name,
      admin: admin ? `${admin.firstName} ${admin.lastName}` : "No Admin",
      students: studentsBySchool.get(String(school.id)) || 0,
      status: school.status,
      createdAt: school.createdAt,
    };
  });
};

// =====================================================
// TENANT GROWTH (pichhle 12 mahine, cumulative schools)
// =====================================================

const GROWTH_MONTHS = 12;

const getTenantGrowthService = async () => {
  const rows = await School.findAll({ attributes: ["createdAt"], raw: true });

  const created = rows.map((row) => new Date(row.createdAt).getTime());
  const now = new Date();
  const result = [];

  for (let i = GROWTH_MONTHS - 1; i >= 0; i -= 1) {
    const start = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1)
    );
    const end = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i + 1, 1)
    );

    const monthName = start.toLocaleString("en-US", {
      month: "short",
      timeZone: "UTC",
    });

    result.push({
      month: `${monthName} '${String(start.getUTCFullYear()).slice(2)}`,
      schools: created.filter((time) => time < end.getTime()).length,
      added: created.filter(
        (time) => time >= start.getTime() && time < end.getTime()
      ).length,
    });
  }

  return result;
};

module.exports = {
  getDashboardService,
  getRecentSchoolsService,
  getTenantGrowthService,
};


// const ClassSubject = require("../models/ClassSubject");
// const AppError = require("../utils/AppError");
// const User = require("../models/User");
// const School = require("../models/School");
// const Class = require("../models/Class");
// const { Op } = require("sequelize");
// const { sequelize } = require("../config/database");
// const { getTeacherAccess } = require("../utils/teacherAccess");

// // =====================================================
// // GET DASHBOARD DATA
// // =====================================================

// const getDashboardService = async (currentUser) => {
//   // ===================================================
//   // SUPER ADMIN
//   // ===================================================


//   if (currentUser.role === "super_admin") {
//     const [
//       totalSchools,
//       activeSchools,
//       inactiveSchools,
//       totalAdmins,
//       totalTeachers,
//       totalStudents,
//     ] = await Promise.all([
//       School.count(),
//       School.count({ where: { status: "active" } }),
//       School.count({ where: { status: "inactive" } }),
//       User.count({ where: { role: "admin" } }),
//       User.count({ where: { role: "teacher" } }),
//       User.count({ where: { role: "student" } }),
//     ]);

//     return {
//       role: "super_admin",
//       title: "Super Admin Dashboard",
//       stats: {
//         totalSchools,
//         activeSchools,
//         inactiveSchools,
//         totalAdmins,
//         totalTeachers,
//         totalStudents,
//       },
//     };
//   }


//   // if (currentUser.role === "super_admin") {
//   //   const [
//   //     totalSchools,
//   //     activeSchools,
//   //     inactiveSchools,
//   //     totalAdmins,
//   //     totalTeachers,
//   //     totalStudents,
//   //   ] = await Promise.all([
//   //     School.count(),
//   //     School.count({ where: { status: "active" } }),
//   //     School.count({ where: { status: "inactive" } }),
//   //     User.count({ where: { role: "admin" } }),
//   //     User.count({ where: { role: "teacher" } }),
//   //     User.count({ where: { role: "student" } }),
//   //   ]);

//   //   return {
//   //     role: "super_admin",
//   //     title: "Super Admin Dashboard",
//   //     stats: {
//   //       totalSchools,
//   //       activeSchools,
//   //       inactiveSchools,
//   //       totalAdmins,
//   //       totalTeachers,
//   //       totalStudents,
//   //     },
//   //   };
//   // }

//   // ===================================================
//   // ADMIN
//   // ===================================================

//   if (currentUser.role === "admin") {
//     if (!currentUser.schoolId) {
//       throw new Error("Admin is not assigned to a school.");
//     }

//     const schoolId = currentUser.schoolId;

//     const [
//       totalTeachers,
//       totalStudents,
//       activeUsers,
//       inactiveUsers,
//     ] = await Promise.all([
//       User.count({
//         where: { schoolId, role: "teacher" },
//       }),
//       User.count({
//         where: { schoolId, role: "student" },
//       }),
//       User.count({
//         where: { schoolId, isActive: true },
//       }),
//       User.count({
//         where: { schoolId, isActive: false },
//       }),
//     ]);

//     return {
//       role: "admin",
//       title: "Admin Dashboard",
//       stats: {
//         totalTeachers,
//         totalStudents,
//         activeUsers,
//         inactiveUsers,
//       },
//     };
//   }

//   // ===================================================
//   // TEACHER
//   // ===================================================

//     if (currentUser.role === "teacher") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Teacher is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     // Class Teacher ki classes + jin mein subject parhata hai.
//     // Naye teacher ke liye error nahi, zero stats.
//     const access = await getTeacherAccess(currentUser);
//     const classIds = access.viewClassIds;

//     const teacherClasses = classIds.length
//       ? await Class.findAll({
//           where: {
//             id: { [Op.in]: classIds },
//             schoolId: currentUser.schoolId,
//             status: "active",
//           },
//           order: [["createdAt", "DESC"]],
//         })
//       : [];

//     const countStudents = (extra = {}) =>
//       classIds.length
//         ? User.count({
//             where: {
//               schoolId: currentUser.schoolId,
//               classId: { [Op.in]: classIds },
//               role: "student",
//               ...extra,
//             },
//           })
//         : 0;

//     const [totalStudents, activeStudents, inactiveStudents] =
//       await Promise.all([
//         countStudents(),
//         countStudents({ isActive: true }),
//         countStudents({ isActive: false }),
//       ]);

//     return {
//       role: "teacher",
//       title: "Teacher Dashboard",
//       stats: {
//         totalClasses: teacherClasses.length,
//         totalStudents,
//         activeStudents,
//         inactiveStudents,
//       },
//       classes: teacherClasses.map((teacherClass) => ({
//         id: teacherClass.id,
//         name: teacherClass.name,
//         code: teacherClass.code,
//         isClassTeacher: access.homeroomClassIds.includes(teacherClass.id),
//         teachesSubject: access.subjectClassIds.includes(teacherClass.id),
//       })),
//     };
//   }
//   // if (currentUser.role === "teacher") {
//   //   if (!currentUser.schoolId) {
//   //     throw new Error("Teacher is not assigned to a school.");
//   //   }

//   //       const assignments = await ClassSubject.findAll({
//   //     where: { teacherId: currentUser.id, status: "active" },
//   //     attributes: ["classId"],
//   //   });

//   //   const assignedClassIds = [...new Set(assignments.map((a) => a.classId))];

//   //   const teacherClasses = assignedClassIds.length
//   //     ? await Class.findAll({
//   //         where: {
//   //           id: { [Op.in]: assignedClassIds },
//   //           schoolId: currentUser.schoolId,
//   //           status: "active",
//   //         },
//   //         order: [["createdAt", "DESC"]],
//   //       })
//   //     : [];

//   //   if (teacherClasses.length === 0) {
//   //     throw new AppError(
//   //       "Teacher is not assigned to any class or subject.",
//   //       400,
//   //       "CLASS_NOT_ASSIGNED"
//   //     );
//   //   }

//   //   const classIds = teacherClasses.map(
//   //     (teacherClass) => teacherClass.id
//   //   );

//   //   const [
//   //     totalStudents,
//   //     activeStudents,
//   //     inactiveStudents,
//   //   ] = await Promise.all([
//   //     User.count({
//   //       where: {
//   //         schoolId: currentUser.schoolId,
//   //         classId: { [Op.in]: classIds },
//   //         role: "student",
//   //       },
//   //     }),
//   //     User.count({
//   //       where: {
//   //         schoolId: currentUser.schoolId,
//   //         classId: { [Op.in]: classIds },
//   //         role: "student",
//   //         isActive: true,
//   //       },
//   //     }),
//   //     User.count({
//   //       where: {
//   //         schoolId: currentUser.schoolId,
//   //         classId: { [Op.in]: classIds },
//   //         role: "student",
//   //         isActive: false,
//   //       },
//   //     }),
//   //   ]);

//   //   return {
//   //     role: "teacher",
//   //     title: "Teacher Dashboard",
//   //     stats: {
//   //       totalClasses: teacherClasses.length,
//   //       totalStudents,
//   //       activeStudents,
//   //       inactiveStudents,
//   //     },
//   //     classes: teacherClasses.map((teacherClass) => ({
//   //       id: teacherClass.id,
//   //       name: teacherClass.name,
//   //       code: teacherClass.code,
//   //     })),
//   //   };
//   // }

//   // ===================================================
//   // STUDENT
//   // ===================================================

//   if (currentUser.role === "student") {
//     const user = await User.findByPk(currentUser.id, {
//       attributes: [
//         "id",
//         "firstName",
//         "lastName",
//         "email",
//         "role",
//         "schoolId",
//         "isActive",
//       ],
//     });

//     if (!user) {
//       throw new Error("User not found.");
//     }

//     return {
//       role: "student",
//       title: "Student Dashboard",
//       profile: user,
//     };
//   }

//   // ===================================================
//   // INVALID ROLE
//   // ===================================================

//   throw new Error("Invalid user role.");
// };

// // =====================================================
// // GET RECENT SCHOOLS
// // =====================================================

// const getRecentSchoolsService = async () => {
//   const schools = await School.findAll({
//     order: [["createdAt", "DESC"]],
//     limit: 5,
//     include: [
//       {
//         model: User,
//         as: "users",
//         attributes: ["id", "firstName", "lastName", "role"],
//       },
//     ],
//   });

//   return schools.map((school) => {
//     const admin = school.users.find(
//       (user) => user.role === "admin"
//     );

//     const students = school.users.filter(
//       (user) => user.role === "student"
//     ).length;

//     return {
//       id: school.id,
//       name: school.name,
//       admin: admin
//         ? `${admin.firstName} ${admin.lastName}`
//         : "No Admin",
//       students,
//       status: school.status,
//       createdAt: school.createdAt,
//     };
//   });
// };

// module.exports = {
//   getDashboardService,
//   getRecentSchoolsService,
// };
