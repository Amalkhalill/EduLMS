const { ClassSubject, Class, StudentSubject, User } = require("../models");
const AppError = require("../utils/AppError");

// Active students enrolled in ONE class-subject (for audience and group pickers)
const listEnrolledStudentsService = async (currentUser, classSubjectId) => {
  const classSubject = await ClassSubject.findByPk(classSubjectId, {
    include: [{ model: Class, as: "class", attributes: ["id", "schoolId"] }],
  });

  if (!classSubject || !classSubject.class) {
    throw new AppError("Class subject not found.", 404, "CLASS_SUBJECT_NOT_FOUND");
  }

  const sameSchool =
    currentUser.role === "super_admin" ||
    String(currentUser.schoolId) === String(classSubject.class.schoolId);

  const teacherOk =
    currentUser.role !== "teacher" ||
    (classSubject.status === "active" &&
      String(classSubject.teacherId) === String(currentUser.id));

  if (!sameSchool || !teacherOk) {
    throw new AppError("You do not have permission for this class subject.", 403, "FORBIDDEN");
  }

  const rows = await StudentSubject.findAll({
    where: { classSubjectId, status: "active" },
    attributes: ["studentId"],
    include: [
      {
        model: User,
        as: "student",
        required: true,
        attributes: ["id", "firstName", "lastName", "email"],
        where: { role: "student", isActive: true, classId: classSubject.classId },
      },
    ],
  });

  return rows
    .map((row) => row.student)
    .sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
    );
};

module.exports = { listEnrolledStudentsService };