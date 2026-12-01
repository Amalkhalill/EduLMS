const { Op,fn,col } = require("sequelize");
const { parseListQuery, escapeLike, buildPagination, pickEnum, pickUuid } = require("../utils/listQuery");
const { sequelize } = require("../config/database");

const Class = require("../models/Class");
const School = require("../models/School");
const User = require("../models/User");
const ClassSubject = require("../models/ClassSubject");

const AppError = require("../utils/AppError");
const { getTeacherAccess } = require("../utils/teacherAccess");
const { isUuid } = require("./announcementTargetService");

const MANAGER_ROLES = ["super_admin", "admin"];
const MAX_TEXT = 100;

// =====================================================
// SMALL HELPERS
// =====================================================

const sameId = (a, b) => String(a) === String(b);

const cleanText = (value) =>
  typeof value === "string" ? value.trim() : "";

// const escapeLike = (value) => value.replace(/[\\%_]/g, "\\$&");

const classInclude = [
  { model: School, as: "school", attributes: ["id", "name"] },
  {
    model: User,
    as: "teacher",
    attributes: ["id", "firstName", "lastName", "email"],
  },
];

// Super Admin aur School Admin hi classes manage karte hain
const assertManager = (currentUser, action) => {
  if (!MANAGER_ROLES.includes(currentUser.role)) {
    throw new AppError(
      `Only school admin or super admin can ${action}.`,
      403,
      "FORBIDDEN"
    );
  }

  if (currentUser.role === "admin" && !currentUser.schoolId) {
    throw new AppError(
      "Admin is not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }
};

// Class load + school ownership check (school context class se aata hai)
const loadManagedClass = async (currentUser, classId, action) => {
  assertManager(currentUser, action);

  const classRecord = await Class.findByPk(classId);

  if (!classRecord) {
    throw new AppError("Class not found.", 404, "CLASS_NOT_FOUND");
  }

  if (
    currentUser.role === "admin" &&
    !sameId(classRecord.schoolId, currentUser.schoolId)
  ) {
    throw new AppError(
      `You do not have permission to ${action}.`,
      403,
      "FORBIDDEN"
    );
  }

  return classRecord;
};

// Code same school mein dobara nahi (A9 aur a9 bhi same maane jate hain)
const assertCodeFree = async (schoolId, code, excludeId = null) => {
  const where = {
    schoolId,
    code: { [Op.iLike]: escapeLike(code) },
  };

  if (excludeId) {
    where.id = { [Op.ne]: excludeId };
  }

  const existing = await Class.findOne({ where, attributes: ["id"] });

  if (existing) {
    throw new AppError(
      "A class with this code already exists in this school.",
      409,
      "CLASS_CODE_ALREADY_EXISTS"
    );
  }
};

const readNameOrCode = (value, label) => {
  const text = cleanText(value);

  if (!text) {
    throw new AppError(
      `${label} is required.`,
      400,
      "VALIDATION_ERROR"
    );
  }

  if (text.length > MAX_TEXT) {
    throw new AppError(
      `${label} cannot be longer than ${MAX_TEXT} characters.`,
      400,
      "VALIDATION_ERROR"
    );
  }

  return text;
};

// =====================================================
// CREATE CLASS
// =====================================================
// School Admin: apne school mein.
// Super Admin: schoolId bhejna zaroori (valid + active school).
// =====================================================

const createClassService = async ({
  creator,
  name,
  code,
  schoolId,
}) => {
  assertManager(creator, "create a class");

  let targetSchoolId;

  if (creator.role === "super_admin") {
    if (!isUuid(schoolId)) {
      throw new AppError(
        "Please select a school for this class.",
        400,
        "SCHOOL_REQUIRED"
      );
    }

    targetSchoolId = schoolId;
  } else {
    if (schoolId && !sameId(schoolId, creator.schoolId)) {
      throw new AppError(
        "You can only create classes for your own school.",
        403,
        "FORBIDDEN"
      );
    }

    targetSchoolId = creator.schoolId;
  }

  const school = await School.findByPk(targetSchoolId);

  if (!school) {
    throw new AppError("School not found.", 404, "SCHOOL_NOT_FOUND");
  }

  if (school.status !== "active") {
    throw new AppError(
      "Cannot create a class unless the school is active.",
      400,
      "SCHOOL_INACTIVE"
    );
  }

  const cleanName = readNameOrCode(name, "Class name");
  const cleanCode = readNameOrCode(code, "Class code");

  await assertCodeFree(school.id, cleanCode);

  return Class.create({
    name: cleanName,
    code: cleanCode,
    schoolId: school.id,
    teacherId: null,
    status: "active",
  });
};

// =====================================================
// GET CLASSES
// =====================================================

// =====================================================
// GET CLASSES (filters + optional pagination)
// =====================================================
// Query: page, limit, search, status (Admin/Super Admin),
//        schoolId (sirf Super Admin)
// =====================================================

const emptyClassesResult = (list) =>
  list.paginate
    ? {
        items: [],
        pagination: buildPagination(list.page, list.limit, 0),
        summary: { total: 0, active: 0, inactive: 0 },
      }
    : [];

const getClassesService = async (currentUser, query = {}) => {
  const list = parseListQuery(query);
  const scope = [];
  let shape = (plain) => plain;

  if (currentUser.role === "super_admin") {
    const schoolId = pickUuid(query.schoolId);

    if (schoolId) scope.push({ schoolId });
  } else if (currentUser.role === "admin") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Admin is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    scope.push({ schoolId: currentUser.schoolId });
  } else if (currentUser.role === "teacher") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Teacher is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    const access = await getTeacherAccess(currentUser);

    if (access.viewClassIds.length === 0) {
      return emptyClassesResult(list);
    }

    scope.push({
      id: { [Op.in]: access.viewClassIds },
      schoolId: currentUser.schoolId,
      status: "active",
    });

    shape = (plain) => {
      const isHomeroom = access.homeroomClassIds.includes(plain.id);
      const teachesHere = access.subjectClassIds.includes(plain.id);

      plain.myRole =
        isHomeroom && teachesHere
          ? "both"
          : isHomeroom
          ? "class_teacher"
          : "subject_teacher";

      return plain;
    };
  } else if (currentUser.role === "student") {
    if (!currentUser.schoolId) {
      throw new AppError(
        "Student is not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    if (!currentUser.classId) {
      throw new AppError(
        "Student is not assigned to a class.",
        400,
        "CLASS_NOT_ASSIGNED"
      );
    }

    scope.push({
      id: currentUser.classId,
      schoolId: currentUser.schoolId,
    });

    shape = (plain) => {
      if (plain.teacher) delete plain.teacher.email;

      return plain;
    };
  } else {
    throw new AppError(
      "You do not have permission to view classes.",
      403,
      "FORBIDDEN"
    );
  }

  const isManager = MANAGER_ROLES.includes(currentUser.role);
  const filters = [];

  const status = pickEnum(query.status, ["active", "inactive"]);

  if (status && isManager) filters.push({ status });

  if (list.search) {
    const pattern = `%${escapeLike(list.search)}%`;

    filters.push({
      [Op.or]: [
        { name: { [Op.iLike]: pattern } },
        { code: { [Op.iLike]: pattern } },
      ],
    });
  }

  const where = { [Op.and]: [...scope, ...filters] };
  const order = [
    ["createdAt", "DESC"],
    ["id", "ASC"],
  ];

  if (!list.paginate) {
    const rows = await Class.findAll({ where, include: classInclude, order });

    return rows.map((row) => shape(row.toJSON()));
  }

  const [{ rows, count }, grouped] = await Promise.all([
    Class.findAndCountAll({
      where,
      include: classInclude,
      order,
      limit: list.limit,
      offset: list.offset,
      distinct: true,
    }),

    isManager
      ? Class.findAll({
          attributes: ["status", [fn("COUNT", col("id")), "total"]],
          where: { [Op.and]: scope },
          group: ["status"],
          raw: true,
        })
      : [],
  ]);

  const byStatus = Object.fromEntries(
    grouped.map((row) => [row.status, Number(row.total)])
  );

  return {
    items: rows.map((row) => shape(row.toJSON())),
    pagination: buildPagination(list.page, list.limit, count),
    summary: {
      total: (byStatus.active || 0) + (byStatus.inactive || 0),
      active: byStatus.active || 0,
      inactive: byStatus.inactive || 0,
    },
  };
};

// const getClassesService = async (currentUser) => {
//   // ---------- SUPER ADMIN ----------
//   if (currentUser.role === "super_admin") {
//     return Class.findAll({
//       include: classInclude,
//       order: [["createdAt", "DESC"]],
//     });
//   }

//   // ---------- ADMIN ----------
//   if (currentUser.role === "admin") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Admin is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     return Class.findAll({
//       where: { schoolId: currentUser.schoolId },
//       include: classInclude,
//       order: [["createdAt", "DESC"]],
//     });
//   }

//   // ---------- TEACHER ----------
//   // Class Teacher ki classes + jin classes mein subject parhata hai.
//   // Koi class na ho to error nahi, khali list.
//   if (currentUser.role === "teacher") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Teacher is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     const access = await getTeacherAccess(currentUser);

//     if (access.viewClassIds.length === 0) {
//       return [];
//     }

//     const classes = await Class.findAll({
//       where: {
//         id: { [Op.in]: access.viewClassIds },
//         schoolId: currentUser.schoolId,
//         status: "active",
//       },
//       include: classInclude,
//       order: [["createdAt", "DESC"]],
//     });

//     // Frontend ke liye: is class mein teacher ka kirdar
//     return classes.map((classRecord) => {
//       const plain = classRecord.toJSON();

//       const isHomeroom = access.homeroomClassIds.includes(classRecord.id);
//       const teachesHere = access.subjectClassIds.includes(classRecord.id);

//       plain.myRole =
//         isHomeroom && teachesHere
//           ? "both"
//           : isHomeroom
//           ? "class_teacher"
//           : "subject_teacher";

//       return plain;
//     });
//   }

//   // ---------- STUDENT ----------
//   if (currentUser.role === "student") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Student is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     if (!currentUser.classId) {
//       throw new AppError(
//         "Student is not assigned to a class.",
//         400,
//         "CLASS_NOT_ASSIGNED"
//       );
//     }

//     const classes = await Class.findAll({
//       where: {
//         id: currentUser.classId,
//         schoolId: currentUser.schoolId,
//       },
//       include: classInclude,
//     });

//     // Student ko teacher ki email nahi dikhani
//     return classes.map((classRecord) => {
//       const plain = classRecord.toJSON();

//       if (plain.teacher) {
//         delete plain.teacher.email;
//       }

//       return plain;
//     });
//   }

//   throw new AppError(
//     "You do not have permission to view classes.",
//     403,
//     "FORBIDDEN"
//   );
// };

// =====================================================
// GET ONE CLASS
// =====================================================

const getClassByIdService = async (currentUser, classId) => {
  const classRecord = await Class.findByPk(classId, {
    include: [
      ...classInclude,
      {
        model: User,
        as: "students",
        attributes: ["id", "firstName", "lastName", "email", "isActive"],
      },
    ],
  });

  if (!classRecord) {
    throw new AppError("Class not found.", 404, "CLASS_NOT_FOUND");
  }

  const denied = () =>
    new AppError(
      "You do not have permission to view this class.",
      403,
      "FORBIDDEN"
    );

  // ---------- SUPER ADMIN ----------
  if (currentUser.role === "super_admin") {
    return classRecord;
  }

  // ---------- ADMIN ----------
  if (currentUser.role === "admin") {
    if (
      !currentUser.schoolId ||
      !sameId(classRecord.schoolId, currentUser.schoolId)
    ) {
      throw denied();
    }

    return classRecord;
  }

  // ---------- TEACHER ----------
  if (currentUser.role === "teacher") {
    if (!sameId(classRecord.schoolId, currentUser.schoolId)) {
      throw denied();
    }

    const access = await getTeacherAccess(currentUser);

    if (!access.viewClassIds.includes(String(classRecord.id))) {
      throw denied();
    }

    return classRecord;
  }

  // ---------- STUDENT ----------
  // Apni class: naam, code, teacher ka naam. Classmates ki list/email nahi.
  if (currentUser.role === "student") {
    if (
      !sameId(classRecord.schoolId, currentUser.schoolId) ||
      !sameId(classRecord.id, currentUser.classId)
    ) {
      throw denied();
    }

    const plain = classRecord.toJSON();

    delete plain.students;

    if (plain.teacher) {
      delete plain.teacher.email;
    }

    return plain;
  }

  throw denied();
};

// =====================================================
// UPDATE CLASS (name, code)
// =====================================================

const updateClassService = async (currentUser, classId, updateData) => {
  const classRecord = await loadManagedClass(
    currentUser,
    classId,
    "update this class"
  );

  const body = updateData || {};
  const changes = {};

  if (body.name !== undefined) {
    changes.name = readNameOrCode(body.name, "Class name");
  }

  if (body.code !== undefined) {
    const code = readNameOrCode(body.code, "Class code");

    if (code.toLowerCase() !== classRecord.code.toLowerCase()) {
      await assertCodeFree(classRecord.schoolId, code, classRecord.id);
    }

    changes.code = code;
  }

  await classRecord.update(changes);

  return classRecord;
};

// =====================================================
// ASSIGN CLASS TEACHER (Class.teacherId)
// =====================================================

const assignTeacherService = async (currentUser, classId, teacherId) => {
  assertManager(currentUser, "assign a class teacher");

  if (!isUuid(teacherId)) {
    throw new AppError("Please select a teacher.", 400, "TEACHER_REQUIRED");
  }

  const busyError = (busyClass) =>
    new AppError(
      busyClass
        ? `This teacher is already the class teacher of "${busyClass.name}" (${busyClass.code}). Remove or replace that assignment first.`
        : "This teacher is already the class teacher of another active class.",
      409,
      "TEACHER_ALREADY_CLASS_TEACHER"
    );

  try {
    return await sequelize.transaction(async (transaction) => {
      const classRecord = await Class.findByPk(classId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!classRecord) {
        throw new AppError("Class not found.", 404, "CLASS_NOT_FOUND");
      }

      if (
        currentUser.role === "admin" &&
        !sameId(classRecord.schoolId, currentUser.schoolId)
      ) {
        throw new AppError(
          "You do not have permission to assign a class teacher.",
          403,
          "FORBIDDEN"
        );
      }

      if (classRecord.status !== "active") {
        throw new AppError(
          "Cannot assign a teacher to an inactive class.",
          400,
          "CLASS_INACTIVE"
        );
      }

      // Teacher row lock: two admins cannot give the same teacher two classes at once
      const teacher = await User.findOne({
        where: {
          id: teacherId,
          role: "teacher",
          schoolId: classRecord.schoolId,
          isActive: true,
          isVerified: true,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!teacher) {
        throw new AppError(
          "Active verified teacher not found in this school.",
          404,
          "TEACHER_NOT_FOUND"
        );
      }

      const busyClass = await Class.findOne({
        where: {
          teacherId: teacher.id,
          status: "active",
          id: { [Op.ne]: classRecord.id },
        },
        attributes: ["id", "name", "code"],
        transaction,
      });

      if (busyClass) throw busyError(busyClass);

      await classRecord.update({ teacherId: teacher.id }, { transaction });

      return classRecord;
    });
  } catch (error) {
    // The database index is the last safety net
    if (error.name === "SequelizeUniqueConstraintError") throw busyError(null);

    throw error;
  }
};
// const assignTeacherService = async (currentUser, classId, teacherId) => {
//   const classRecord = await loadManagedClass(
//     currentUser,
//     classId,
//     "assign a class teacher"
//   );

//   if (classRecord.status !== "active") {
//     throw new AppError(
//       "Cannot assign a teacher to an inactive class.",
//       400,
//       "CLASS_INACTIVE"
//     );
//   }

//   if (!isUuid(teacherId)) {
//     throw new AppError(
//       "Please select a teacher.",
//       400,
//       "TEACHER_REQUIRED"
//     );
//   }

//   const teacher = await User.findOne({
//     where: {
//       id: teacherId,
//       role: "teacher",
//       schoolId: classRecord.schoolId,
//       isActive: true,
//       isVerified: true,
//     },
//   });

//   if (!teacher) {
//     throw new AppError(
//       "Active verified teacher not found in this school.",
//       404,
//       "TEACHER_NOT_FOUND"
//     );
//   }

//   await classRecord.update({ teacherId: teacher.id });

//   return classRecord;
// };

// =====================================================
// REMOVE CLASS TEACHER
// =====================================================

const removeTeacherService = async (currentUser, classId) => {
  const classRecord = await loadManagedClass(
    currentUser,
    classId,
    "remove the class teacher"
  );

  await classRecord.update({ teacherId: null });

  return classRecord;
};

// =====================================================
// DEACTIVATE CLASS
// =====================================================
// Class + uske sab ACTIVE ClassSubjects ek transaction mein inactive.
// StudentSubjects ko haath nahi lagta (history safe).
// =====================================================

const deactivateClassService = async (currentUser, classId) => {
  const classRecord = await loadManagedClass(
    currentUser,
    classId,
    "deactivate this class"
  );

  if (classRecord.status === "inactive") {
    throw new AppError(
      "Class is already inactive.",
      400,
      "CLASS_ALREADY_INACTIVE"
    );
  }

  const deactivatedClassSubjects = await sequelize.transaction(
    async (transaction) => {
      await classRecord.update({ status: "inactive" }, { transaction });

      const [count] = await ClassSubject.update(
        { status: "inactive" },
        {
          where: { classId: classRecord.id, status: "active" },
          transaction,
        }
      );

      return count;
    }
  );

  return {
    message:
      deactivatedClassSubjects > 0
        ? `Class deactivated successfully. ${deactivatedClassSubjects} subject assignment(s) were deactivated too.`
        : "Class deactivated successfully.",
    deactivatedClassSubjects,
  };
};

// =====================================================
// ACTIVATE CLASS
// =====================================================
// ClassSubjects khud active nahi hote (kuch pehle se manually
// inactive ho sakte hain). Unhe Class Subjects page se activate karein.
// =====================================================

const activateClassService = async (currentUser, classId) => {
  const classRecord = await loadManagedClass(
    currentUser,
    classId,
    "activate this class"
  );

  if (classRecord.status === "active") {
    throw new AppError(
      "Class is already active.",
      400,
      "CLASS_ALREADY_ACTIVE"
    );
  }

  const school = await School.findByPk(classRecord.schoolId, {
    attributes: ["id", "status"],
  });

  if (!school || school.status !== "active") {
    throw new AppError(
      "Cannot activate a class while its school is not active.",
      400,
      "SCHOOL_INACTIVE"
    );
  }

  if (classRecord.teacherId) {
    const classTeacher = await User.findByPk(classRecord.teacherId, {
      attributes: ["id", "role", "isActive"],
    });

    if (
      !classTeacher ||
      classTeacher.role !== "teacher" ||
      !classTeacher.isActive
    ) {
      throw new AppError(
        "The class teacher of this class is inactive. Assign an active class teacher (or remove the current one) first.",
        409,
        "CLASS_TEACHER_INACTIVE"
      );
    }
  }

    if (classRecord.teacherId) {
    const busyClass = await Class.findOne({
      where: {
        teacherId: classRecord.teacherId,
        status: "active",
        id: { [Op.ne]: classRecord.id },
      },
      attributes: ["id", "name", "code"],
    });

    if (busyClass) {
      throw new AppError(
        `The class teacher of this class is already the class teacher of "${busyClass.name}" (${busyClass.code}). Remove or change the class teacher of this class first.`,
        409,
        "CLASS_TEACHER_BUSY"
      );
    }
  }

  try {
    await classRecord.update({ status: "active" });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      throw new AppError(
        "The class teacher of this class is already the class teacher of another active class.",
        409,
        "CLASS_TEACHER_BUSY"
      );
    }

    throw error;
  }

  return {
    message:
      "Class activated successfully. Re-activate its subject assignments from the Class Subjects page if needed.",
  };
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createClassService,
  getClassesService,
  getClassByIdService,
  updateClassService,
  assignTeacherService,
  removeTeacherService,
  deactivateClassService,
  activateClassService,
};
// const { Op } = require("sequelize");

// const Class = require("../models/Class");
// const School = require("../models/School");
// const User = require("../models/User");
// const ClassSubject = require("../models/ClassSubject");

// const AppError = require("../utils/AppError");

// // =====================================================
// // CREATE CLASS
// // =====================================================

// const createClassService = async ({
//   creator,
//   name,
//   code,
// }) => {
//   // Only Admin can create classes
//   if (creator.role !== "admin") {
//     throw new AppError(
//       "Only school admin can create a class.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (!creator.schoolId) {
//     throw new AppError(
//       "Admin is not assigned to a school.",
//       400,
//       "SCHOOL_NOT_ASSIGNED"
//     );
//   }

//   // Check school
//   const school = await School.findByPk(
//     creator.schoolId
//   );

//   if (!school) {
//     throw new AppError(
//       "School not found.",
//       404,
//       "SCHOOL_NOT_FOUND"
//     );
//   }

//   if (school.status !== "active") {
//     throw new AppError(
//       "Cannot create a class unless the school is active.",
//       400,
//       "SCHOOL_INACTIVE"
//     );
//   }

//   // Check duplicate class code inside same school
//   const existingClass = await Class.findOne({
//     where: {
//       schoolId: creator.schoolId,
//       code,
//     },
//   });

//   if (existingClass) {
//     throw new AppError(
//       "A class with this code already exists in your school.",
//       409,
//       "CLASS_CODE_ALREADY_EXISTS"
//     );
//   }

//   const newClass = await Class.create({
//     name,
//     code,
//     schoolId: creator.schoolId,
//     teacherId: null,
//     status: "active",
//   });

//   return newClass;
// };

// // =====================================================
// // GET CLASSES
// // =====================================================

// const getClassesService = async (currentUser) => {
//   let where = {};

//   // SUPER ADMIN
//   if (currentUser.role === "super_admin") {
//     where = {};
//   }

//   // ADMIN
//   else if (currentUser.role === "admin") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Admin is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     where = {
//       schoolId: currentUser.schoolId,
//     };
//   }

//   // TEACHER
//  // TEACHER
// else if (currentUser.role === "teacher") {
//   if (!currentUser.schoolId) {
//     throw new AppError(
//       "Teacher is not assigned to a school.",
//       400,
//       "SCHOOL_NOT_ASSIGNED"
//     );
//   }

//   const teacherClassSubjects = await ClassSubject.findAll({
//     where: {
//       teacherId: currentUser.id,
//       status: "active",
//     },
//     attributes: ["classId"],
//   });

//   if (teacherClassSubjects.length === 0) {
//     throw new AppError(
//       "Teacher is not assigned to any class or subject.",
//       400,
//       "CLASS_NOT_ASSIGNED"
//     );
//   }

//   const classIds = [
//     ...new Set(
//       teacherClassSubjects.map(
//         (item) => item.classId
//       )
//     ),
//   ];

//   where = {
//     id: {
//       [Op.in]: classIds,
//     },
//     schoolId: currentUser.schoolId,
//     status: "active",
//   };
// }

//   // STUDENT
//   else if (currentUser.role === "student") {
//     if (!currentUser.schoolId) {
//       throw new AppError(
//         "Student is not assigned to a school.",
//         400,
//         "SCHOOL_NOT_ASSIGNED"
//       );
//     }

//     if (!currentUser.classId) {
//       throw new AppError(
//         "Student is not assigned to a class.",
//         400,
//         "CLASS_NOT_ASSIGNED"
//       );
//     }

//     where = {
//       id: currentUser.classId,
//       schoolId: currentUser.schoolId,
//     };
//   }

//   else {
//     throw new AppError(
//       "You do not have permission to view classes.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   const classes = await Class.findAll({
//     where,

//     include: [
//       {
//         model: School,
//         as: "school",
//         attributes: ["id", "name"],
//       },
//       {
//         model: User,
//         as: "teacher",
//         attributes: [
//           "id",
//           "firstName",
//           "lastName",
//           "email",
//         ],
//       },
//     ],

//     order: [["createdAt", "DESC"]],
//   });

//   return classes;
// };

// // =====================================================
// // GET ONE CLASS
// // =====================================================

// const getClassByIdService = async (
//   currentUser,
//   classId
// ) => {
//   const classRecord = await Class.findByPk(classId, {
//     include: [
//       {
//         model: School,
//         as: "school",
//         attributes: ["id", "name"],
//       },
//       {
//         model: User,
//         as: "teacher",
//         attributes: [
//           "id",
//           "firstName",
//           "lastName",
//           "email",
//         ],
//       },
//       {
//         model: User,
//         as: "students",
//         attributes: [
//           "id",
//           "firstName",
//           "lastName",
//           "email",
//           "isActive",
//         ],
//       },
//     ],
//   });

//   if (!classRecord) {
//     throw new AppError(
//       "Class not found.",
//       404,
//       "CLASS_NOT_FOUND"
//     );
//   }

//   // SUPER ADMIN
//   if (currentUser.role === "super_admin") {
//     return classRecord;
//   }

//   // ADMIN
//   if (currentUser.role === "admin") {
//     if (
//       !currentUser.schoolId ||
//       classRecord.schoolId !== currentUser.schoolId
//     ) {
//       throw new AppError(
//         "You do not have permission to view this class.",
//         403,
//         "FORBIDDEN"
//       );
//     }

//     return classRecord;
//   }

//   // TEACHER
//   // TEACHER
// if (currentUser.role === "teacher") {
//   if (
//     classRecord.schoolId !== currentUser.schoolId
//   ) {
//     throw new AppError(
//       "You do not have permission to view this class.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   const teacherAssignment =
//     await ClassSubject.findOne({
//       where: {
//         classId,
//         teacherId: currentUser.id,
//         status: "active",
//       },
//     });

//   if (!teacherAssignment) {
//     throw new AppError(
//       "You do not have permission to view this class.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   return classRecord;
// }

//   // STUDENT
//   if (currentUser.role === "student") {
//     if (
//       classRecord.schoolId !== currentUser.schoolId ||
//       classRecord.id !== currentUser.classId
//     ) {
//       throw new AppError(
//         "You do not have permission to view this class.",
//         403,
//         "FORBIDDEN"
//       );
//     }

//     return classRecord;
//   }

//   throw new AppError(
//     "You do not have permission to view this class.",
//     403,
//     "FORBIDDEN"
//   );
// };

// // =====================================================
// // UPDATE CLASS
// // =====================================================

// const updateClassService = async (
//   currentUser,
//   classId,
//   updateData
// ) => {
//   if (currentUser.role !== "admin") {
//     throw new AppError(
//       "Only school admin can update classes.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (!currentUser.schoolId) {
//     throw new AppError(
//       "Admin is not assigned to a school.",
//       400,
//       "SCHOOL_NOT_ASSIGNED"
//     );
//   }

//   const classRecord = await Class.findByPk(classId);

//   if (!classRecord) {
//     throw new AppError(
//       "Class not found.",
//       404,
//       "CLASS_NOT_FOUND"
//     );
//   }

//   if (
//     classRecord.schoolId !== currentUser.schoolId
//   ) {
//     throw new AppError(
//       "You do not have permission to update this class.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   // Check duplicate code
//   if (
//     updateData.code &&
//     updateData.code !== classRecord.code
//   ) {
//     const existingClass = await Class.findOne({
//       where: {
//         schoolId: currentUser.schoolId,
//         code: updateData.code,
//         id: {
//           [Op.ne]: classId,
//         },
//       },
//     });

//     if (existingClass) {
//       throw new AppError(
//         "A class with this code already exists.",
//         409,
//         "CLASS_CODE_ALREADY_EXISTS"
//       );
//     }
//   }

//   // Only allow these fields
//   const allowedData = {};

//   if (updateData.name !== undefined) {
//     allowedData.name = updateData.name;
//   }

//   if (updateData.code !== undefined) {
//     allowedData.code = updateData.code;
//   }

//   await classRecord.update(allowedData);

//   return classRecord;
// };

// // =====================================================
// // ASSIGN TEACHER
// // =====================================================

// const assignTeacherService = async (
//   currentUser,
//   classId,
//   teacherId
// ) => {
//   if (currentUser.role !== "admin") {
//     throw new AppError(
//       "Only school admin can assign teachers.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (!currentUser.schoolId) {
//     throw new AppError(
//       "Admin is not assigned to a school.",
//       400,
//       "SCHOOL_NOT_ASSIGNED"
//     );
//   }

//   const classRecord = await Class.findByPk(classId);

//   if (!classRecord) {
//     throw new AppError(
//       "Class not found.",
//       404,
//       "CLASS_NOT_FOUND"
//     );
//   }

//   if (classRecord.status === "inactive") {
//     throw new AppError(
//       "Cannot assign a teacher to an inactive class.",
//       400,
//       "CLASS_INACTIVE"
//     );
//   }

//   if (
//     classRecord.schoolId !== currentUser.schoolId
//   ) {
//     throw new AppError(
//       "This class does not belong to your school.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   const teacher = await User.findOne({
//     where: {
//       id: teacherId,
//       role: "teacher",
//       schoolId: currentUser.schoolId,
//       isActive: true,
//       isVerified: true,
//     },
//   });

//   if (!teacher) {
//     throw new AppError(
//       "Teacher not found in your school.",
//       404,
//       "TEACHER_NOT_FOUND"
//     );
//   }

//   // const existingClass = await Class.findOne({
//   //   where: {
//   //     teacherId: teacher.id,
//   //     id: {
//   //       [Op.ne]: classId,
//   //     },
//   //   },
//   // });

//   // if (existingClass) {
//   //   throw new AppError(
//   //     "This teacher is already assigned to another class.",
//   //     409,
//   //     "TEACHER_ALREADY_ASSIGNED"
//   //   );
//   // }

//   await classRecord.update({
//     teacherId: teacher.id,
//   });

//   return classRecord;
// };

// // =====================================================
// // REMOVE TEACHER
// // =====================================================

// const removeTeacherService = async (
//   currentUser,
//   classId
// ) => {
//   if (currentUser.role !== "admin") {
//     throw new AppError(
//       "Only school admin can remove teachers.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (!currentUser.schoolId) {
//     throw new AppError(
//       "Admin is not assigned to a school.",
//       400,
//       "SCHOOL_NOT_ASSIGNED"
//     );
//   }

//   const classRecord = await Class.findByPk(classId);

//   if (!classRecord) {
//     throw new AppError(
//       "Class not found.",
//       404,
//       "CLASS_NOT_FOUND"
//     );
//   }

//   if (
//     classRecord.schoolId !== currentUser.schoolId
//   ) {
//     throw new AppError(
//       "You do not have permission to modify this class.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   await classRecord.update({
//     teacherId: null,
//   });

//   return classRecord;
// };

// // =====================================================
// // DEACTIVATE CLASS
// // =====================================================

// const deactivateClassService = async (
//   currentUser,
//   classId
// ) => {
//   if (currentUser.role !== "admin") {
//     throw new AppError(
//       "Only school admin can deactivate classes.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (!currentUser.schoolId) {
//     throw new AppError(
//       "Admin is not assigned to a school.",
//       400,
//       "SCHOOL_NOT_ASSIGNED"
//     );
//   }

//   const classRecord = await Class.findByPk(classId);

//   if (!classRecord) {
//     throw new AppError(
//       "Class not found.",
//       404,
//       "CLASS_NOT_FOUND"
//     );
//   }

//   if (
//     classRecord.schoolId !== currentUser.schoolId
//   ) {
//     throw new AppError(
//       "You do not have permission to deactivate this class.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (classRecord.status === "inactive") {
//     throw new AppError(
//       "Class is already inactive.",
//       400,
//       "CLASS_ALREADY_INACTIVE"
//     );
//   }

//   await classRecord.update({
//     status: "inactive",
//   });

//   return {
//     message: "Class deactivated successfully.",
//   };
// };

// // =====================================================
// // ACTIVATE CLASS
// // =====================================================

// const activateClassService = async (
//   currentUser,
//   classId
// ) => {
//   if (currentUser.role !== "admin") {
//     throw new AppError(
//       "Only school admin can activate classes.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (!currentUser.schoolId) {
//     throw new AppError(
//       "Admin is not assigned to a school.",
//       400,
//       "SCHOOL_NOT_ASSIGNED"
//     );
//   }

//   const classRecord = await Class.findByPk(classId);

//   if (!classRecord) {
//     throw new AppError(
//       "Class not found.",
//       404,
//       "CLASS_NOT_FOUND"
//     );
//   }

//   if (
//     classRecord.schoolId !== currentUser.schoolId
//   ) {
//     throw new AppError(
//       "You do not have permission to activate this class.",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   if (classRecord.status === "active") {
//     throw new AppError(
//       "Class is already active.",
//       400,
//       "CLASS_ALREADY_ACTIVE"
//     );
//   }

//   await classRecord.update({
//     status: "active",
//   });

//   return {
//     message: "Class activated successfully.",
//   };
// };

// // =====================================================
// // EXPORT
// // =====================================================

// module.exports = {
//   createClassService,
//   getClassesService,
//   getClassByIdService,
//   updateClassService,
//   assignTeacherService,
//   removeTeacherService,
//   deactivateClassService,
//   activateClassService,
// };
