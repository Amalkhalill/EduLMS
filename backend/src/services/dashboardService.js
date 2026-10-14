const User = require("../models/User");
const School = require("../models/School");
const Class = require("../models/Class");
const { Op } = require("sequelize");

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

      School.count({
        where: {
          status: "active",
        },
      }),

      School.count({
        where: {
          status: "inactive",
        },
      }),

      User.count({
        where: {
          role: "admin",
        },
      }),

      User.count({
        where: {
          role: "teacher",
        },
      }),

      User.count({
        where: {
          role: "student",
        },
      }),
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

  // ===================================================
  // ADMIN
  // ===================================================

  if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new Error(
        "Admin is not assigned to a school."
      );
    }

    const schoolId = currentUser.schoolId;

    const [
      totalTeachers,
      totalStudents,
      activeUsers,
      inactiveUsers,
    ] = await Promise.all([
      User.count({
        where: {
          schoolId,
          role: "teacher",
        },
      }),

      User.count({
        where: {
          schoolId,
          role: "student",
        },
      }),

      User.count({
        where: {
          schoolId,
          isActive: true,
        },
      }),

      User.count({
        where: {
          schoolId,
          isActive: false,
        },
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
    throw new Error(
      "Teacher is not assigned to a school."
    );
  }

  // Find ALL classes assigned to this teacher
  const teacherClasses = await Class.findAll({
    where: {
      teacherId: currentUser.id,
      schoolId: currentUser.schoolId,
    },
    order: [["createdAt", "DESC"]],
  });

  // Teacher must have at least one class
  if (teacherClasses.length === 0) {
    throw new Error(
      "Teacher is not assigned to any class."
    );
  }

  // Get all class IDs
  const classIds = teacherClasses.map(
    (teacherClass) => teacherClass.id
  );

  // Total students in ALL teacher's classes
  const totalStudents = await User.count({
    where: {
      schoolId: currentUser.schoolId,
      classId: {
        [Op.in]: classIds,
      },
      role: "student",
    },
  });

  // Active students in ALL teacher's classes
  const activeStudents = await User.count({
    where: {
      schoolId: currentUser.schoolId,
      classId: {
        [Op.in]: classIds,
      },
      role: "student",
      isActive: true,
    },
  });

  // Inactive students in ALL teacher's classes
  const inactiveStudents = await User.count({
    where: {
      schoolId: currentUser.schoolId,
      classId: {
        [Op.in]: classIds,
      },
      role: "student",
      isActive: false,
    },
  });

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

  // if (currentUser.role === "teacher") {
  //   if (!currentUser.schoolId) {
  //     throw new Error(
  //       "Teacher is not assigned to a school."
  //     );
  //   }

  //   // Find teacher's assigned class
  //   const teacherClass = await Class.findOne({
  //     where: {
  //       teacherId: currentUser.id,
  //       schoolId: currentUser.schoolId,
  //     },
  //   });

  //   // Teacher must have a class
  //   if (!teacherClass) {
  //     throw new Error(
  //       "Teacher is not assigned to a class."
  //     );
  //   }

  //   // Total students in teacher's class
  //   const totalStudents = await User.count({
  //     where: {
  //       schoolId: currentUser.schoolId,
  //       classId: teacherClass.id,
  //       role: "student",
  //     },
  //   });

  //   // Active students in teacher's class
  //   const activeStudents = await User.count({
  //     where: {
  //       schoolId: currentUser.schoolId,
  //       classId: teacherClass.id,
  //       role: "student",
  //       isActive: true,
  //     },
  //   });

  //   // Inactive students in teacher's class
  //   const inactiveStudents = await User.count({
  //     where: {
  //       schoolId: currentUser.schoolId,
  //       classId: teacherClass.id,
  //       role: "student",
  //       isActive: false,
  //     },
  //   });

  //   return {
  //     role: "teacher",
  //     title: "Teacher Dashboard",

  //     stats: {
  //       totalStudents,
  //       activeStudents,
  //       inactiveStudents,
  //     },

  //     class: {
  //       id: teacherClass.id,
  //       name: teacherClass.name,
  //       code: teacherClass.code,
  //     },
  //   };
  // }

  // ===================================================
  // STUDENT
  // ===================================================

  if (currentUser.role === "student") {
    const user = await User.findByPk(
      currentUser.id,
      {
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "role",
          "schoolId",
          "isActive",
        ],
      }
    );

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
    order: [
      ["createdAt", "DESC"]
    ],

    limit: 5,

    include: [
      {
        model: User,
        as: "users",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "role"
        ]
      }
    ]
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

      createdAt: school.createdAt
    };
  });
};

module.exports = {
  getDashboardService,
  getRecentSchoolsService,
};
