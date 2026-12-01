const { ClassSubject, Class, Subject, User, StudentSubject, School } = require("../models");
const { sequelize } = require("../config/database");
const AppError = require("../utils/AppError");
const { Op } = require("sequelize");
const { parseListQuery, escapeLike, buildPagination, pickEnum, pickUuid } = require("../utils/listQuery");

// =====================================================
// ASSIGN TEACHER TO CLASS + SUBJECT
// =====================================================

const createClassSubjectService = async (data, currentUser) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError(
      "You are not allowed to assign teachers to subjects",
      403,
      "FORBIDDEN"
    );
  }

  const { classId, subjectId, teacherId } = data;

  if (!classId || !subjectId || !teacherId) {
    throw new AppError(
      "classId, subjectId and teacherId are required",
      400,
      "VALIDATION_ERROR"
    );
  }

  const classRecord = await Class.findByPk(classId);

  if (!classRecord) {
    throw new AppError("Class not found", 404, "CLASS_NOT_FOUND");
  }

  if (classRecord.status !== "active") {
    throw new AppError("Class is not active", 400, "CLASS_INACTIVE");
  }

  const subject = await Subject.findByPk(subjectId);

  if (!subject) {
    throw new AppError("Subject not found", 404, "SUBJECT_NOT_FOUND");
  }

  if (subject.status !== "active") {
    throw new AppError("Subject is not active", 400, "SUBJECT_INACTIVE");
  }

  const teacher = await User.findByPk(teacherId);

  if (!teacher) {
    throw new AppError("Teacher not found", 404, "TEACHER_NOT_FOUND");
  }

  if (teacher.role !== "teacher") {
    throw new AppError("Selected user is not a teacher", 400, "NOT_A_TEACHER");
  }

  if (!teacher.isActive) {
    throw new AppError("Teacher is not active", 400, "TEACHER_INACTIVE");
  }

  if (!teacher.isVerified) {
    throw new AppError("Teacher is not verified", 400, "TEACHER_NOT_VERIFIED");
  }

  // Admin sirf apne school mein
  if (currentUser.role === "admin") {
    if (String(classRecord.schoolId) !== String(currentUser.schoolId)) {
      throw new AppError("Class does not belong to your school", 403, "FORBIDDEN");
    }
  }

  // Class, subject aur teacher ek hi school ke hon
  if (
    String(classRecord.schoolId) !== String(subject.schoolId) ||
    String(classRecord.schoolId) !== String(teacher.schoolId)
  ) {
    throw new AppError(
      "Class, subject and teacher must belong to the same school",
      400,
      "SCHOOL_MISMATCH"
    );
  }

  const school = await School.findByPk(classRecord.schoolId, {
    attributes: ["id", "status"],
  });

  if (!school || school.status !== "active") {
    throw new AppError("School is not active", 400, "SCHOOL_INACTIVE");
  }

  const existing = await ClassSubject.findOne({
    where: { classId, subjectId },
  });

  if (existing) {
    throw new AppError(
      "This subject is already assigned to this class",
      409,
      "CLASS_SUBJECT_EXISTS"
    );
  }

  // Default: class ke sab active students auto-enroll.
  // autoEnrollStudents: false bhej kar band bhi kiya ja sakta hai.
  const autoEnroll =
    data.autoEnrollStudents !== false &&
    data.autoEnrollStudents !== "false";

  return sequelize.transaction(async (transaction) => {
    const classSubject = await ClassSubject.create(
      { classId, subjectId, teacherId, status: "active" },
      { transaction }
    );

    let enrolledStudents = 0;

    if (autoEnroll) {
      const students = await User.findAll({
        where: {
          classId,
          schoolId: classRecord.schoolId,
          role: "student",
          isActive: true,
        },
        attributes: ["id"],
        transaction,
      });

      if (students.length > 0) {
        await StudentSubject.bulkCreate(
          students.map((student) => ({
            studentId: student.id,
            classSubjectId: classSubject.id,
            status: "active",
          })),
          { transaction }
        );

        enrolledStudents = students.length;
      }
    }

    return { ...classSubject.toJSON(), enrolledStudents };
  });
};
// const createClassSubjectService = async (data, currentUser) => {
//   // Only Super Admin and Admin can assign teachers
//   if (!["super_admin", "admin"].includes(currentUser.role)) {
//     throw new AppError(
//       "You are not allowed to assign teachers to subjects",
//       403
//     );
//   }

//   const { classId, subjectId, teacherId } = data;

//   if (!classId || !subjectId || !teacherId) {
//     throw new AppError(
//       "classId, subjectId and teacherId are required",
//       400
//     );
//   }

//   // ===================================================
//   // GET CLASS
//   // ===================================================

//   const classRecord = await Class.findByPk(classId);

//   if (!classRecord) {
//     throw new AppError("Class not found", 404);
//   }

//   if (classRecord.status !== "active") {
//     throw new AppError("Class is not active", 400);
//   }

//   // ===================================================
//   // GET SUBJECT
//   // ===================================================

//   const subject = await Subject.findByPk(subjectId);

//   if (!subject) {
//     throw new AppError("Subject not found", 404);
//   }

//   if (subject.status !== "active") {
//     throw new AppError("Subject is not active", 400);
//   }

//   // ===================================================
//   // GET TEACHER
//   // ===================================================

//   const teacher = await User.findByPk(teacherId);

//   if (!teacher) {
//     throw new AppError("Teacher not found", 404);
//   }

//   if (teacher.role !== "teacher") {
//     throw new AppError(
//       "Selected user is not a teacher",
//       400
//     );
//   }

//   if (!teacher.isActive) {
//     throw new AppError("Teacher is not active", 400);
//   }

//   if (!teacher.isVerified) {
//     throw new AppError("Teacher is not verified", 400);
//   }

//   // ===================================================
//   // MULTI-TENANT VALIDATION
//   // ===================================================

//   // Super Admin can work across schools
//   // Admin must stay inside own school.

//   if (currentUser.role === "admin") {
//     if (classRecord.schoolId !== currentUser.schoolId) {
//       throw new AppError(
//         "Class does not belong to your school",
//         403
//       );
//     }

//     if (subject.schoolId !== currentUser.schoolId) {
//       throw new AppError(
//         "Subject does not belong to your school",
//         403
//       );
//     }

//     if (teacher.schoolId !== currentUser.schoolId) {
//       throw new AppError(
//         "Teacher does not belong to your school",
//         403
//       );
//     }
//   }

//   // ===================================================
//   // CLASS, SUBJECT AND TEACHER MUST BELONG
//   // TO THE SAME SCHOOL
//   // ===================================================

//   if (classRecord.schoolId !== subject.schoolId) {
//     throw new AppError(
//       "Class and subject must belong to the same school",
//       400
//     );
//   }

//   if (classRecord.schoolId !== teacher.schoolId) {
//     throw new AppError(
//       "Class and teacher must belong to the same school",
//       400
//     );
//   }

//   // ===================================================
//   // PREVENT DUPLICATE CLASS + SUBJECT
//   // ===================================================

//   const existingClassSubject = await ClassSubject.findOne({
//     where: {
//       classId,
//       subjectId,
//     },
//   });

//   if (existingClassSubject) {
//     throw new AppError(
//       "This subject is already assigned to this class",
//       409
//     );
//   }

//   // ===================================================
//   // CREATE CLASS SUBJECT
//   // ===================================================

//   return await ClassSubject.create({
//     classId,
//     subjectId,
//     teacherId,
//     status: "active",
//   });
// };


// =====================================================
// GET ALL CLASS SUBJECTS
// =====================================================

// =====================================================
// GET ALL CLASS SUBJECTS (filters + optional pagination)
// =====================================================
// Query: page, limit, search (class / subject / teacher), status,
//        classId, subjectId, teacherId (Admin/Super Admin),
//        schoolId (sirf Super Admin)
// =====================================================

const getClassSubjectsService = async (currentUser, query = {}) => {
  const list = parseListQuery(query);
  const scope = [];
  const isManager = ["super_admin", "admin"].includes(currentUser.role);

  if (currentUser.role === "super_admin") {
    const schoolId = pickUuid(query.schoolId);

    if (schoolId) scope.push({ "$class.schoolId$": schoolId });
  } else if (currentUser.role === "admin") {
    scope.push({ "$class.schoolId$": currentUser.schoolId });
  } else if (currentUser.role === "teacher") {
    scope.push({
      teacherId: currentUser.id,
      status: "active",
      "$class.schoolId$": currentUser.schoolId,
    });
  } else if (currentUser.role === "student") {
    throw new AppError(
      "Students should access subjects through their enrollments.",
      403,
      "USE_STUDENT_SUBJECTS"
    );
  } else {
    throw new AppError(
      "You are not allowed to view class subjects",
      403,
      "FORBIDDEN"
    );
  }

  const filters = [];

  const classId = pickUuid(query.classId);
  const subjectId = pickUuid(query.subjectId);
  const teacherId = pickUuid(query.teacherId);
  const status = pickEnum(query.status, ["active", "inactive"]);

  if (classId) filters.push({ classId });
  if (subjectId) filters.push({ subjectId });
  if (teacherId && isManager) filters.push({ teacherId });
  if (status && isManager) filters.push({ status });

  list.search
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .forEach((term) => {
      const pattern = `%${escapeLike(term)}%`;

      filters.push({
        [Op.or]: [
          { "$class.name$": { [Op.iLike]: pattern } },
          { "$class.code$": { [Op.iLike]: pattern } },
          { "$subject.name$": { [Op.iLike]: pattern } },
          { "$subject.code$": { [Op.iLike]: pattern } },
          { "$teacher.firstName$": { [Op.iLike]: pattern } },
          { "$teacher.lastName$": { [Op.iLike]: pattern } },
        ],
      });
    });

  const options = {
    where: { [Op.and]: [...scope, ...filters] },
    include: [
      {
        model: Class,
        as: "class",
        attributes: ["id", "name", "code", "schoolId"],
      },
      {
        model: Subject,
        as: "subject",
        attributes: ["id", "name", "code", "schoolId"],
      },
      {
        model: User,
        as: "teacher",
        attributes: ["id", "firstName", "lastName", "email", "schoolId"],
      },
    ],
    order: [
      ["createdAt", "DESC"],
      ["id", "ASC"],
    ],
    subQuery: false,
  };

  if (!list.paginate) {
    return ClassSubject.findAll(options);
  }

  const { rows, count } = await ClassSubject.findAndCountAll({
    ...options,
    limit: list.limit,
    offset: list.offset,
    distinct: true,
  });

  return {
    items: rows,
    pagination: buildPagination(list.page, list.limit, count),
  };
};
// const getClassSubjectsService = async (currentUser) => {
//   const where = {};

//   // ===================================================
//   // SUPER ADMIN
//   // ===================================================

//   if (currentUser.role === "super_admin") {
//     // All schools
//   }

//   // ===================================================
//   // ADMIN
//   // ===================================================

//   else if (currentUser.role === "admin") {
//     where["$class.schoolId$"] = currentUser.schoolId;
//   }

//   // ===================================================
//   // TEACHER
//   // ===================================================

//   else if (currentUser.role === "teacher") {
//     where.teacherId = currentUser.id;
//     where.status = "active";
//     where["$class.schoolId$"] = currentUser.schoolId;
//   }

//   // ===================================================
//   // STUDENT
//   // ===================================================

//   else if (currentUser.role === "student") {
//     throw new AppError(
//       "Students should access subjects through their enrollments.",
//       403,
//       "USE_STUDENT_SUBJECTS"
//     );
//   }

//   else {
//     throw new AppError(
//       "You are not allowed to view class subjects",
//       403,
//       "FORBIDDEN"
//     );
//   }

//   return await ClassSubject.findAll({
//     where,

//     include: [
//       {
//         model: Class,
//         as: "class",
//         attributes: [
//           "id",
//           "name",
//           "code",
//           "schoolId",
//         ],
//       },

//       {
//         model: Subject,
//         as: "subject",
//         attributes: [
//           "id",
//           "name",
//           "code",
//           "schoolId",
//         ],
//       },

//       {
//         model: User,
//         as: "teacher",
//         attributes: [
//           "id",
//           "firstName",
//           "lastName",
//           "email",
//           "schoolId",
//         ],
//       },
//     ],

//     order: [["createdAt", "DESC"]],
//   });
// };


// =====================================================
// GET CLASS SUBJECT BY ID
// =====================================================

const getClassSubjectByIdService = async (
  classSubjectId,
  currentUser
) => {
  const classSubject = await ClassSubject.findByPk(
    classSubjectId,
    {
      include: [
        {
          model: Class,
          as: "class",
        },
        {
          model: Subject,
          as: "subject",
        },
        {
          model: User,
          as: "teacher",
          attributes: [
            "id",
            "firstName",
            "lastName",
            "email",
            "schoolId",
          ],
        },
      ],
    }
  );

  if (!classSubject) {
    throw new AppError(
      "Class subject not found",
      404
    );
  }

  // Super Admin → any school
  if (currentUser.role === "super_admin") {
    return classSubject;
  }

  // Admin → own school
  if (currentUser.role === "admin") {
    if (
      classSubject.class.schoolId !==
      currentUser.schoolId
    ) {
      throw new AppError(
        "You are not allowed to access this class subject",
        403
      );
    }

    return classSubject;
  }

  // Teacher → only their assigned ClassSubject
  if (currentUser.role === "teacher") {
    if (
      classSubject.teacherId !== currentUser.id ||
      classSubject.status !== "active"
    ) {
      throw new AppError(
        "You are not allowed to access this class subject",
        403
      );
    }

    return classSubject;
  }

  // Student → only enrolled ClassSubject
  if (currentUser.role === "student") {
    const enrollment = await StudentSubject.findOne({
      where: {
        studentId: currentUser.id,
        classSubjectId: classSubject.id,
        status: "active",
      },
    });

    if (!enrollment) {
      throw new AppError(
        "You are not enrolled in this subject",
        403
      );
    }

    return classSubject;
  }

  throw new AppError(
    "You are not allowed to access this class subject",
    403
  );
};


// =====================================================
// CHANGE TEACHER
// =====================================================

const changeTeacherService = async (
  classSubjectId,
  teacherId,
  currentUser
) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError(
      "You are not allowed to change the teacher",
      403
    );
  }

  const classSubject = await ClassSubject.findByPk(
    classSubjectId
  );

  if (!classSubject) {
    throw new AppError(
      "Class subject not found",
      404
    );
  }

  const classRecord = await Class.findByPk(
    classSubject.classId
  );

  if (!classRecord) {
    throw new AppError(
      "Class not found",
      404
    );
  }

  if (classRecord.status !== "active") {
    throw new AppError(
      "Class is not active",
      400
    );
  }

  const subject = await Subject.findByPk(
    classSubject.subjectId
  );

  if (!subject) {
    throw new AppError(
      "Subject not found",
      404
    );
  }

  if (subject.status !== "active") {
    throw new AppError(
      "Subject is not active",
      400
    );
  }
  if (classSubject.status !== "active") {
    throw new AppError(
      "Activate this class subject before changing its teacher",
      409,
      "CLASS_SUBJECT_INACTIVE"
    );
  }

  const school = await School.findByPk(classRecord.schoolId, {
    attributes: ["id", "status"],
  });

  if (!school || school.status !== "active") {
    throw new AppError("School is not active", 400, "SCHOOL_INACTIVE");
  }

  const teacher = await User.findByPk(
    teacherId
  );

  if (!teacher) {
    throw new AppError(
      "Teacher not found",
      404
    );
  }

  if (teacher.role !== "teacher") {
    throw new AppError(
      "Selected user is not a teacher",
      400
    );
  }

  if (!teacher.isActive || !teacher.isVerified) {
    throw new AppError(
      "Teacher must be active and verified",
      400
    );
  }
  if (String(classSubject.teacherId) === String(teacherId)) {
    throw new AppError(
      "This teacher is already assigned to this subject",
      400,
      "SAME_TEACHER"
    );
  }


  // Admin → own school only
  if (
    currentUser.role === "admin" &&
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You are not allowed to modify this class subject",
      403
    );
  }

  // Class + Subject + Teacher must be same school
  if (
    classRecord.schoolId !== subject.schoolId ||
    classRecord.schoolId !== teacher.schoolId
  ) {
    throw new AppError(
      "Class, subject and teacher must belong to the same school",
      400
    );
  }

  await classSubject.update({
    teacherId,
  });

  return classSubject;
};




// =====================================================
// REMOVE TEACHER
// =====================================================

const removeTeacherService = async (
  classSubjectId,
  currentUser
) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError(
      "You are not allowed to remove the teacher",
      403
    );
  }

  const classSubject = await ClassSubject.findByPk(
    classSubjectId
  );

  if (!classSubject) {
    throw new AppError("Class subject not found", 404);
  }

  const classRecord = await Class.findByPk(
    classSubject.classId
  );

  if (
    currentUser.role === "admin" &&
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You are not allowed to modify this class subject",
      403
    );
  }

  // Soft remove
  await classSubject.update({
    status: "inactive",
  });

  return classSubject;
};


// =====================================================
// ACTIVATE CLASS SUBJECT
// =====================================================

const activateClassSubjectService = async (
  classSubjectId,
  currentUser
) => {
  if (!["super_admin", "admin"].includes(currentUser.role)) {
    throw new AppError(
      "You are not allowed to activate class subjects",
      403
    );
  }

  const classSubject = await ClassSubject.findByPk(
    classSubjectId
  );

  if (!classSubject) {
    throw new AppError(
      "Class subject not found",
      404
    );
  }

  const classRecord = await Class.findByPk(
    classSubject.classId
  );

  if (!classRecord) {
    throw new AppError(
      "Class not found",
      404
    );
  }

  const subject = await Subject.findByPk(
    classSubject.subjectId
  );

  if (!subject) {
    throw new AppError(
      "Subject not found",
      404
    );
  }

  const teacher = await User.findByPk(
    classSubject.teacherId
  );

  if (!teacher) {
    throw new AppError(
      "Teacher not found",
      404
    );
  }

  // Admin → own school only
  if (
    currentUser.role === "admin" &&
    classRecord.schoolId !== currentUser.schoolId
  ) {
    throw new AppError(
      "You are not allowed to activate this class subject",
      403
    );
  }

  if (classRecord.status !== "active") {
    throw new AppError(
      "Cannot activate because the class is inactive",
      400
    );
  }

  if (subject.status !== "active") {
    throw new AppError(
      "Cannot activate because the subject is inactive",
      400
    );
  }

  if (teacher.role !== "teacher") {
    throw new AppError(
      "Assigned user is not a teacher",
      400
    );
  }

  if (!teacher.isActive || !teacher.isVerified) {
    throw new AppError(
      "Teacher must be active and verified",
      400
    );
  }

  if (
    classRecord.schoolId !== subject.schoolId ||
    classRecord.schoolId !== teacher.schoolId
  ) {
    throw new AppError(
      "Class, subject and teacher must belong to the same school",
      400
    );
  }

  await classSubject.update({
    status: "active",
  });

  return classSubject;
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createClassSubjectService,
  getClassSubjectsService,
  getClassSubjectByIdService,
  changeTeacherService,
  removeTeacherService,
  activateClassSubjectService,
};  