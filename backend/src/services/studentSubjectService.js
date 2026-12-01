const { Op } = require("sequelize");

const { sequelize } = require("../config/database");

const StudentSubject = require("../models/StudentSubject");
const ClassSubject = require("../models/ClassSubject");
const User = require("../models/User");
const Class = require("../models/Class");
const School = require("../models/School");
const Subject = require("../models/Subject");

const AppError = require("../utils/AppError");
const { getTeacherAccess } = require("../utils/teacherAccess");
const { isUuid } = require("./announcementTargetService");

const ENROLLER_ROLES = ["super_admin", "admin", "teacher"];

const sameId = (a, b) => String(a) === String(b);

const assertEnroller = (currentUser) => {
  if (!ENROLLER_ROLES.includes(currentUser.role)) {
    throw new AppError(
      "You do not have permission to enroll students.",
      403,
      "FORBIDDEN"
    );
  }

  if (currentUser.role !== "super_admin" && !currentUser.schoolId) {
    throw new AppError(
      "You are not assigned to a school.",
      400,
      "SCHOOL_NOT_ASSIGNED"
    );
  }
};



// Enrolls a student in every ACTIVE class subject of the class.
// Existing active rows are skipped, inactive rows are re-activated.
const enrollStudentInClassSubjects = async (
  studentId,
  classId,
  transaction = null
) => {
  const classSubjects = await ClassSubject.findAll({
    where: { classId, status: "active" },
    attributes: ["id"],
    transaction,
  });

  if (classSubjects.length === 0) return 0;

  const ids = classSubjects.map((row) => row.id);

  const existing = await StudentSubject.findAll({
    where: { studentId, classSubjectId: { [Op.in]: ids } },
    transaction,
  });

  const known = new Set(existing.map((row) => String(row.classSubjectId)));
  const toCreate = ids.filter((id) => !known.has(String(id)));
  const toReactivate = existing
    .filter((row) => row.status === "inactive")
    .map((row) => row.id);

  if (toCreate.length > 0) {
    await StudentSubject.bulkCreate(
      toCreate.map((classSubjectId) => ({
        studentId,
        classSubjectId,
        status: "active",
      })),
      { transaction }
    );
  }

  if (toReactivate.length > 0) {
    await StudentSubject.update(
      { status: "active" },
      { where: { id: { [Op.in]: toReactivate } }, transaction }
    );
  }

  return toCreate.length + toReactivate.length;
};

// =====================================================
// LOAD A CLASS SUBJECT THAT STUDENTS CAN BE ENROLLED IN
// =====================================================
// - doosre school ka ho to 404 (existence leak nahi)
// - teacher sirf apna
// - class, subject, school, teacher sab active hon
// =====================================================

const loadEnrollableClassSubject = async (currentUser, classSubjectId) => {
  const classSubject = await ClassSubject.findByPk(classSubjectId, {
    include: [
      { model: Class, as: "class", attributes: ["id", "schoolId", "status"] },
      { model: Subject, as: "subject", attributes: ["id", "schoolId", "status"] },
      {
        model: User,
        as: "teacher",
        attributes: ["id", "schoolId", "role", "isActive"],
      },
    ],
  });

  if (
    !classSubject ||
    !classSubject.class ||
    !classSubject.subject ||
    (currentUser.role !== "super_admin" &&
      !sameId(classSubject.class.schoolId, currentUser.schoolId))
  ) {
    throw new AppError(
      "Class subject not found.",
      404,
      "CLASS_SUBJECT_NOT_FOUND"
    );
  }

  if (
    currentUser.role === "teacher" &&
    !sameId(classSubject.teacherId, currentUser.id)
  ) {
    throw new AppError(
      "You can only enroll students in subjects assigned to you.",
      403,
      "FORBIDDEN"
    );
  }

  if (classSubject.status !== "active") {
    throw new AppError(
      "Cannot enroll a student in an inactive class subject.",
      400,
      "CLASS_SUBJECT_INACTIVE"
    );
  }

  if (classSubject.class.status !== "active") {
    throw new AppError(
      "Cannot enroll students in an inactive class.",
      400,
      "CLASS_INACTIVE"
    );
  }

  if (classSubject.subject.status !== "active") {
    throw new AppError(
      "Cannot enroll students in an inactive subject.",
      400,
      "SUBJECT_INACTIVE"
    );
  }

  const school = await School.findByPk(classSubject.class.schoolId, {
    attributes: ["id", "status"],
  });

  if (!school || school.status !== "active") {
    throw new AppError(
      "Cannot enroll students while the school is not active.",
      400,
      "SCHOOL_INACTIVE"
    );
  }

  const teacher = classSubject.teacher;

  if (!teacher || teacher.role !== "teacher") {
    throw new AppError(
      "Invalid teacher assigned to this class subject.",
      400,
      "INVALID_TEACHER"
    );
  }

  if (!sameId(teacher.schoolId, classSubject.class.schoolId)) {
    throw new AppError(
      "Teacher and class do not belong to the same school.",
      400,
      "SCHOOL_MISMATCH"
    );
  }

  if (!teacher.isActive) {
    throw new AppError(
      "Cannot enroll a student because the assigned teacher is inactive.",
      400,
      "TEACHER_INACTIVE"
    );
  }

  return classSubject;
};

// =====================================================
// ENROLL ONE STUDENT
// =====================================================

const enrollStudentService = async (
  currentUser,
  studentId,
  classSubjectId
) => {
  assertEnroller(currentUser);

  const student = await User.findOne({
    where: { id: studentId, role: "student" },
  });

  // Doosre school ka student: "not found" (existence leak nahi)
  if (
    !student ||
    (currentUser.role !== "super_admin" &&
      !sameId(student.schoolId, currentUser.schoolId))
  ) {
    throw new AppError("Student not found.", 404, "STUDENT_NOT_FOUND");
  }

  if (!student.isActive) {
    throw new AppError(
      "Student account is inactive.",
      400,
      "STUDENT_INACTIVE"
    );
  }

  if (!student.classId) {
    throw new AppError(
      "Student is not assigned to a class.",
      400,
      "CLASS_NOT_ASSIGNED"
    );
  }

  const classSubject = await loadEnrollableClassSubject(
    currentUser,
    classSubjectId
  );

  if (!sameId(student.classId, classSubject.classId)) {
    throw new AppError(
      "Student cannot be enrolled in a subject from another class.",
      400,
      "CLASS_MISMATCH"
    );
  }

  if (!sameId(student.schoolId, classSubject.class.schoolId)) {
    throw new AppError(
      "Student and class subject do not belong to the same school.",
      400,
      "SCHOOL_MISMATCH"
    );
  }

  const existingEnrollment = await StudentSubject.findOne({
    where: { studentId, classSubjectId },
  });

  if (existingEnrollment && existingEnrollment.status === "active") {
    throw new AppError(
      "Student is already enrolled in this subject.",
      409,
      "STUDENT_ALREADY_ENROLLED"
    );
  }

  if (existingEnrollment) {
    await existingEnrollment.update({ status: "active" });

    return existingEnrollment;
  }

  return StudentSubject.create({
    studentId,
    classSubjectId,
    status: "active",
  });
};

// =====================================================
// ENROLL MANY STUDENTS (whole class, or a chosen list)
// =====================================================
// body.studentIds khali ho to class ke SAB active students.
// Pehle se active wale skip, inactive wale dobara active.
// =====================================================

const enrollClassBulkService = async (currentUser, classSubjectId, body) => {
  assertEnroller(currentUser);

  if (!isUuid(classSubjectId)) {
    throw new AppError(
      "Please select a class subject.",
      400,
      "CLASS_SUBJECT_REQUIRED"
    );
  }

  const classSubject = await loadEnrollableClassSubject(
    currentUser,
    classSubjectId
  );

  const where = {
    classId: classSubject.classId,
    schoolId: classSubject.class.schoolId,
    role: "student",
    isActive: true,
  };

  const requested = Array.isArray(body?.studentIds)
    ? [...new Set(body.studentIds.map(String))]
    : [];

  if (requested.length > 0) {
    if (!requested.every(isUuid)) {
      throw new AppError(
        "A selected student ID is not valid.",
        400,
        "INVALID_STUDENTS"
      );
    }

    where.id = { [Op.in]: requested };
  }

  const students = await User.findAll({ where, attributes: ["id"] });

  if (students.length === 0) {
    throw new AppError(
      "No active students found in this class.",
      400,
      "NO_STUDENTS"
    );
  }

  if (requested.length > 0 && students.length !== requested.length) {
    throw new AppError(
      "Some selected students are not active students of this class.",
      400,
      "INVALID_STUDENTS"
    );
  }

  const studentIds = students.map((student) => String(student.id));

  const existing = await StudentSubject.findAll({
    where: { classSubjectId, studentId: { [Op.in]: studentIds } },
    attributes: ["id", "studentId", "status"],
  });

  const existingByStudent = new Map(
    existing.map((row) => [String(row.studentId), row])
  );

  const toCreate = studentIds.filter((id) => !existingByStudent.has(id));

  const toReactivate = existing.filter((row) => row.status === "inactive");

  const alreadyEnrolled = existing.length - toReactivate.length;

  await sequelize.transaction(async (transaction) => {
    if (toCreate.length > 0) {
      await StudentSubject.bulkCreate(
        toCreate.map((studentId) => ({
          studentId,
          classSubjectId,
          status: "active",
        })),
        { transaction }
      );
    }

    if (toReactivate.length > 0) {
      await StudentSubject.update(
        { status: "active" },
        {
          where: { id: { [Op.in]: toReactivate.map((row) => row.id) } },
          transaction,
        }
      );
    }
  });

  return {
    total: studentIds.length,
    enrolled: toCreate.length,
    reactivated: toReactivate.length,
    alreadyEnrolled,
  };
};

// =====================================================
// REMOVE STUDENT FROM SUBJECT (soft)
// =====================================================

const removeStudentSubjectService = async (
  currentUser,
  studentId,
  classSubjectId
) => {
  const enrollment = await StudentSubject.findOne({
    where: { studentId, classSubjectId },
    include: [
      {
        model: User,
        as: "student",
        attributes: ["id", "schoolId", "classId", "role"],
      },
      {
        model: ClassSubject,
        as: "classSubject",
        attributes: ["id", "teacherId", "classId"],
      },
    ],
  });

  if (!enrollment) {
    throw new AppError(
      "Student subject enrollment not found.",
      404,
      "ENROLLMENT_NOT_FOUND"
    );
  }

  if (currentUser.role === "super_admin") {
    // allowed
  } else if (currentUser.role === "admin") {
    if (!sameId(enrollment.student.schoolId, currentUser.schoolId)) {
      throw new AppError(
        "You do not have permission to modify this enrollment.",
        403,
        "FORBIDDEN"
      );
    }
  } else if (currentUser.role === "teacher") {
    if (!sameId(enrollment.classSubject.teacherId, currentUser.id)) {
      throw new AppError(
        "You can only modify enrollments for subjects assigned to you.",
        403,
        "FORBIDDEN"
      );
    }

    if (!sameId(enrollment.student.schoolId, currentUser.schoolId)) {
      throw new AppError(
        "You cannot modify enrollments from another school.",
        403,
        "FORBIDDEN"
      );
    }
  } else {
    throw new AppError(
      "You do not have permission to modify enrollments.",
      403,
      "FORBIDDEN"
    );
  }

  if (enrollment.status === "inactive") {
    throw new AppError(
      "Student is already removed from this subject.",
      400,
      "ENROLLMENT_ALREADY_INACTIVE"
    );
  }

  await enrollment.update({ status: "inactive" });

  return {
    message: "Student removed from subject successfully.",
  };
};

// =====================================================
// GET A STUDENT'S SUBJECTS
// =====================================================
// Super Admin: koi bhi. Admin: apne school ka.
// Teacher: apni classes ka student, lekin SIRF apne subjects ki enrollments.
// Student: sirf apni.
// =====================================================

const getStudentSubjectsService = async (currentUser, studentId) => {
  const student = await User.findOne({
    where: { id: studentId, role: "student" },
  });

  if (!student) {
    throw new AppError("Student not found.", 404, "STUDENT_NOT_FOUND");
  }

  const denied = () =>
    new AppError(
      "You do not have permission to view these subjects.",
      403,
      "FORBIDDEN"
    );

  let allowedClassSubjectIds = null;

  if (currentUser.role === "super_admin") {
    // allowed
  } else if (currentUser.role === "admin") {
    if (!sameId(student.schoolId, currentUser.schoolId)) throw denied();
  } else if (currentUser.role === "teacher") {
    if (!sameId(student.schoolId, currentUser.schoolId)) throw denied();

    const access = await getTeacherAccess(currentUser);

    if (!access.viewClassIds.includes(String(student.classId))) {
      throw denied();
    }

    // Class Teacher hona subject access nahi deta
    allowedClassSubjectIds = access.classSubjectIds;

    if (allowedClassSubjectIds.length === 0) {
      return [];
    }
  } else if (currentUser.role === "student") {
    if (!sameId(currentUser.id, studentId)) {
      throw new AppError(
        "You can only view your own subjects.",
        403,
        "FORBIDDEN"
      );
    }
  } else {
    throw denied();
  }

  const where = { studentId, status: "active" };

  if (allowedClassSubjectIds) {
    where.classSubjectId = { [Op.in]: allowedClassSubjectIds };
  }

  return StudentSubject.findAll({
    where,
    include: [
      {
        model: User,
        as: "student",
        attributes: ["id", "firstName", "lastName", "email"],
      },
      {
        model: ClassSubject,
        as: "classSubject",
        where: { status: "active" },
        include: [
          {
            model: Class,
            as: "class",
            attributes: ["id", "name", "code"],
          },
          {
            model: Subject,
            as: "subject",
            attributes: ["id", "name", "code", "description"],
          },
          {
            model: User,
            as: "teacher",
            attributes: ["id", "firstName", "lastName", "email"],
          },
        ],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

module.exports = {
  enrollStudentInClassSubjects,
  enrollStudentService,
  enrollClassBulkService,
  removeStudentSubjectService,
  getStudentSubjectsService,
};



// const StudentSubject = require("../models/StudentSubject");
// const ClassSubject = require("../models/ClassSubject");
// const User = require("../models/User");
// const Class = require("../models/Class");

// const AppError = require("../utils/AppError");

// // =====================================================
// // VALIDATE STUDENT SUBJECT RELATION
// // =====================================================

// const validateStudentSubjectRelation = async (
//     studentId,
//     classSubjectId
// ) => {
//     // ===============================================
//     // FIND STUDENT
//     // ===============================================

//     const student = await User.findOne({
//         where: {
//             id: studentId,
//             role: "student",
//         },
//     });

//     if (!student) {
//         throw new AppError(
//             "Student not found.",
//             404,
//             "STUDENT_NOT_FOUND"
//         );
//     }

//     if (!student.isActive) {
//         throw new AppError(
//             "Student account is inactive.",
//             400,
//             "STUDENT_INACTIVE"
//         );
//     }

//     if (!student.classId) {
//         throw new AppError(
//             "Student is not assigned to a class.",
//             400,
//             "CLASS_NOT_ASSIGNED"
//         );
//     }

//     // ===============================================
//     // FIND CLASS SUBJECT
//     // ===============================================

//     const classSubject =
//         await ClassSubject.findByPk(classSubjectId, {
//             include: [
//                 {
//                     model: Class,
//                     as: "class",
//                     attributes: [
//                         "id",
//                         "schoolId",
//                         "status",
//                     ],
//                 },
//                 {
//                     model: User,
//                     as: "teacher",
//                     attributes: [
//                         "id",
//                         "schoolId",
//                         "role",
//                         "isActive",
//                     ],
//                 },
//             ],
//         });

//     if (!classSubject) {
//         throw new AppError(
//             "Class subject not found.",
//             404,
//             "CLASS_SUBJECT_NOT_FOUND"
//         );
//     }

//     if (classSubject.status !== "active") {
//         throw new AppError(
//             "Cannot enroll a student in an inactive class subject.",
//             400,
//             "CLASS_SUBJECT_INACTIVE"
//         );
//     }

//     // ===============================================
//     // CLASS MUST MATCH STUDENT CLASS
//     // ===============================================

//     if (
//         String(student.classId) !==
//         String(classSubject.classId)
//     ) {
//         throw new AppError(
//             "Student cannot be enrolled in a subject from another class.",
//             400,
//             "CLASS_MISMATCH"
//         );
//     }

//     // ===============================================
//     // SCHOOL SECURITY
//     // ===============================================

//     if (
//         String(student.schoolId) !==
//         String(classSubject.class.schoolId)
//     ) {
//         throw new AppError(
//             "Student and class subject do not belong to the same school.",
//             400,
//             "SCHOOL_MISMATCH"
//         );
//     }

//     // ===============================================
//     // VALIDATE TEACHER
//     // ===============================================

//     if (
//         !classSubject.teacher ||
//         classSubject.teacher.role !== "teacher"
//     ) {
//         throw new AppError(
//             "Invalid teacher assigned to this class subject.",
//             400,
//             "INVALID_TEACHER"
//         );
//     }

//     if (
//         String(classSubject.teacher.schoolId) !==
//         String(student.schoolId)
//     ) {
//         throw new AppError(
//             "Teacher and student do not belong to the same school.",
//             400,
//             "SCHOOL_MISMATCH"
//         );
//     }

//     if (!classSubject.teacher.isActive) {
//         throw new AppError(
//             "Cannot enroll a student because the assigned teacher is inactive.",
//             400,
//             "TEACHER_INACTIVE"
//         );
//     }

//     return {
//         student,
//         classSubject,
//     };
// };

// // =====================================================
// // ENROLL STUDENT
// // =====================================================

// const enrollStudentService = async (
//     currentUser,
//     studentId,
//     classSubjectId
// ) => {
//     // ===============================================
//     // VALIDATE RELATION FIRST
//     // ===============================================

//     const {
//         student,
//         classSubject,
//     } = await validateStudentSubjectRelation(
//         studentId,
//         classSubjectId
//     );

//     // ===============================================
//     // SUPER ADMIN
//     // ===============================================

//     if (currentUser.role === "super_admin") {
//         // Super Admin can enroll students globally.
//     }

//     // ===============================================
//     // ADMIN
//     // ===============================================

//     else if (currentUser.role === "admin") {
//         if (!currentUser.schoolId) {
//             throw new AppError(
//                 "Admin is not assigned to a school.",
//                 400,
//                 "SCHOOL_NOT_ASSIGNED"
//             );
//         }

//         if (
//             String(student.schoolId) !==
//             String(currentUser.schoolId)
//         ) {
//             throw new AppError(
//                 "You can only enroll students from your own school.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }
//     }

//     // ===============================================
//     // TEACHER
//     // ===============================================

//     else if (currentUser.role === "teacher") {
//         if (
//             String(classSubject.teacherId) !==
//             String(currentUser.id)
//         ) {
//             throw new AppError(
//                 "You can only enroll students in subjects assigned to you.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }

//         if (
//             String(student.schoolId) !==
//             String(currentUser.schoolId)
//         ) {
//             throw new AppError(
//                 "You cannot enroll students from another school.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }
//     }

//     // ===============================================
//     // STUDENT / OTHER
//     // ===============================================

//     else {
//         throw new AppError(
//             "You do not have permission to enroll students.",
//             403,
//             "FORBIDDEN"
//         );
//     }

//     // ===============================================
//     // CHECK EXISTING ENROLLMENT
//     // ===============================================

//     const existingEnrollment =
//         await StudentSubject.findOne({
//             where: {
//                 studentId,
//                 classSubjectId,
//             },
//         });

//     // ===============================================
//     // ALREADY ACTIVE
//     // ===============================================

//     if (
//         existingEnrollment &&
//         existingEnrollment.status === "active"
//     ) {
//         throw new AppError(
//             "Student is already enrolled in this subject.",
//             409,
//             "STUDENT_ALREADY_ENROLLED"
//         );
//     }

//     // ===============================================
//     // REACTIVATE ENROLLMENT
//     // ===============================================

//     if (
//         existingEnrollment &&
//         existingEnrollment.status === "inactive"
//     ) {
//         await existingEnrollment.update({
//             status: "active",
//         });

//         return existingEnrollment;
//     }

//     // ===============================================
//     // CREATE ENROLLMENT
//     // ===============================================

//     const enrollment =
//         await StudentSubject.create({
//             studentId,
//             classSubjectId,
//             status: "active",
//         });

//     return enrollment;
// };

// // =====================================================
// // REMOVE STUDENT FROM SUBJECT
// // =====================================================

// const removeStudentSubjectService = async (
//     currentUser,
//     studentId,
//     classSubjectId
// ) => {
//     const enrollment =
//         await StudentSubject.findOne({
//             where: {
//                 studentId,
//                 classSubjectId,
//             },
//             include: [
//                 {
//                     model: User,
//                     as: "student",
//                     attributes: [
//                         "id",
//                         "schoolId",
//                         "classId",
//                         "role",
//                     ],
//                 },
//                 {
//                     model: ClassSubject,
//                     as: "classSubject",
//                     attributes: [
//                         "id",
//                         "teacherId",
//                         "classId",
//                     ],
//                 },
//             ],
//         });

//     if (!enrollment) {
//         throw new AppError(
//             "Student subject enrollment not found.",
//             404,
//             "ENROLLMENT_NOT_FOUND"
//         );
//     }

//     // SUPER ADMIN
//     if (currentUser.role === "super_admin") {
//         // Allowed
//     }

//     // ADMIN
//     else if (currentUser.role === "admin") {
//         if (
//             String(enrollment.student.schoolId) !==
//             String(currentUser.schoolId)
//         ) {
//             throw new AppError(
//                 "You do not have permission to modify this enrollment.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }
//     }

//     // TEACHER
//     else if (currentUser.role === "teacher") {
//         if (
//             String(
//                 enrollment.classSubject.teacherId
//             ) !== String(currentUser.id)
//         ) {
//             throw new AppError(
//                 "You can only modify enrollments for subjects assigned to you.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }
//         if (
//             String(enrollment.student.schoolId) !==
//             String(currentUser.schoolId)
//         ) {
//             throw new AppError(
//                 "You cannot modify enrollments from another school.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }
//     }

//     else {
//         throw new AppError(
//             "You do not have permission to modify enrollments.",
//             403,
//             "FORBIDDEN"
//         );
//     }

//     if (enrollment.status === "inactive") {
//         throw new AppError(
//             "Student is already removed from this subject.",
//             400,
//             "ENROLLMENT_ALREADY_INACTIVE"
//         );
//     }

//     // Soft remove
//     await enrollment.update({
//         status: "inactive",
//     });

//     return {
//         message: "Student removed from subject successfully.",
//     };
// };

// // =====================================================
// // GET STUDENT SUBJECTS
// // =====================================================

// const getStudentSubjectsService = async (
//     currentUser,
//     studentId
// ) => {
//     // ===============================================
//     // FIND STUDENT
//     // ===============================================

//     const student = await User.findOne({
//         where: {
//             id: studentId,
//             role: "student",
//         },
//     });

//     if (!student) {
//         throw new AppError(
//             "Student not found.",
//             404,
//             "STUDENT_NOT_FOUND"
//         );
//     }

//     // ===============================================
//     // PERMISSIONS
//     // ===============================================

//     if (currentUser.role === "super_admin") {
//         // Allowed
//     }

//     else if (currentUser.role === "admin") {
//         if (
//             String(student.schoolId) !==
//             String(currentUser.schoolId)
//         ) {
//             throw new AppError(
//                 "You do not have permission to view these subjects.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }
//     }

//     else if (currentUser.role === "teacher") {
//         const teacherEnrollment =
//             await StudentSubject.findOne({
//                 where: {
//                     studentId,
//                     status: "active",
//                 },
//                 include: [
//                     {
//                         model: ClassSubject,
//                         as: "classSubject",
//                         where: {
//                             teacherId: currentUser.id,
//                             status: "active",
//                         },
//                     },
//                 ],
//             });

//         if (!teacherEnrollment) {
//             throw new AppError(
//                 "You do not have permission to view this student's subjects.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }
//     }

//     else if (currentUser.role === "student") {
//         if (
//             String(currentUser.id) !==
//             String(studentId)
//         ) {
//             throw new AppError(
//                 "You can only view your own subjects.",
//                 403,
//                 "FORBIDDEN"
//             );
//         }
//     }

//     else {
//         throw new AppError(
//             "You do not have permission to view subjects.",
//             403,
//             "FORBIDDEN"
//         );
//     }

//     // ===============================================
//     // FETCH SUBJECTS
//     // ===============================================

//     const enrollments =
//         await StudentSubject.findAll({
//             where: {
//                 studentId,
//                 status: "active",
//             },

//             include: [
//                  {
//                 model: User,
//                 as: "student",
//                 attributes: [
//                     "id",
//                     "firstName",
//                     "lastName",
//                     "email",
//                 ],
//             },
//                 {
//                     model: ClassSubject,
//                     as: "classSubject",
//                     where: {
//                         status: "active",
//                     },

//                     include: [
                        
//                         {
//                             model: Class,
//                             as: "class",
//                             attributes: [
//                                 "id",
//                                 "name",
//                                 "code",
//                             ],
//                         },
//                         {
//                             model: require(
//                                 "../models/Subject"
//                             ),
//                             as: "subject",
//                             attributes: [
//                                 "id",
//                                 "name",
//                                 "code",
//                                 "description",
//                             ],
//                         },
//                         {
//                             model: User,
//                             as: "teacher",
//                             attributes: [
//                                 "id",
//                                 "firstName",
//                                 "lastName",
//                                 "email",
//                             ],
//                         },
//                     ],
//                 },
//             ],

//             order: [["createdAt", "DESC"]],
//         });

//     return enrollments;
// };

// module.exports = {
//     enrollStudentService,
//     removeStudentSubjectService,
//     getStudentSubjectsService,
// };