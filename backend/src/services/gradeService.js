// =====================================================
// GRADE SERVICE (live computed, koi naya table nahi)
// =====================================================

const { Op } = require("sequelize");

const {
  Assessment,
  AssessmentResult,
  AssessmentSubmission,
  ClassSubject,
  Class,
  Subject,
  User,
  StudentSubject,
} = require("../models");

const AppError = require("../utils/AppError");
const { round2, getLetterGrade } = require("../utils/assessmentGrading");
const { parseListQuery, buildPagination } = require("../utils/listQuery");

const PASS_PERCENT = 50;

const sameId = (a, b) => String(a) === String(b);

const toNumberOrNull = (value) =>
  value === null || value === undefined ? null : Number(value);

// items: [{ percentage, weightage }]
const computeSubjectGrade = (items) => {
  if (items.length === 0) {
    return {
      percentage: null,
      letterGrade: null,
      method: null,
      gradedWeight: 0,
      isPassed: null,
    };
  }

  const weighted = items.filter(
    (item) => item.weightage !== null && item.weightage > 0
  );

  let percentage;
  let method;
  let gradedWeight = 0;

  if (weighted.length > 0) {
    const totalWeight = weighted.reduce((sum, item) => sum + item.weightage, 0);

    percentage =
      weighted.reduce((sum, item) => sum + item.percentage * item.weightage, 0) /
      totalWeight;

    method = "weighted";
    gradedWeight = round2(totalWeight);
  } else {
    percentage =
      items.reduce((sum, item) => sum + item.percentage, 0) / items.length;

    method = "average";
  }

  percentage = round2(percentage);

  return {
    percentage,
    letterGrade: getLetterGrade(percentage),
    method,
    gradedWeight,
    isPassed: percentage >= PASS_PERCENT,
  };
};

// Sirf CURRENT (submitted) attempt ke results
const currentAttemptInclude = {
  model: AssessmentSubmission,
  as: "submission",
  required: true,
  where: { status: "submitted" },
  attributes: [],
};

// =====================================================
// STUDENT: MY GRADES (sirf released results)
// =====================================================

const getMyGradesService = async (student) => {
  if (!student || student.role !== "student") {
    throw new AppError("Access denied.", 403, "ACCESS_DENIED");
  }

  const enrollments = await StudentSubject.findAll({
    where: { studentId: student.id, status: "active" },
    include: [
      {
        model: ClassSubject,
        as: "classSubject",
        required: true,
        where: { status: "active" },
        include: [
          { model: Class, as: "class", attributes: ["id", "name", "code"] },
          { model: Subject, as: "subject", attributes: ["id", "name", "code"] },
          {
            model: User,
            as: "teacher",
            attributes: ["id", "firstName", "lastName"],
          },
        ],
      },
    ],
  });

  if (enrollments.length === 0) return [];

  const classSubjectIds = enrollments.map((row) => row.classSubjectId);

  const results = await AssessmentResult.findAll({
    where: { studentId: student.id, isReleased: true, status: "graded" },
    include: [
      {
        model: Assessment,
        as: "assessment",
        required: true,
        where: { classSubjectId: { [Op.in]: classSubjectIds } },
        attributes: [
          "id",
          "title",
          "type",
          "weightage",
          "totalMarks",
          "classSubjectId",
          "dueAt",
        ],
      },
      currentAttemptInclude,
    ],
  });

  const byClassSubject = new Map();

  results.forEach((row) => {
    const key = String(row.assessment.classSubjectId);

    if (!byClassSubject.has(key)) byClassSubject.set(key, []);

    byClassSubject.get(key).push(row);
  });

  return enrollments
    .map((enrollment) => {
      const classSubject = enrollment.classSubject;
      const rows = byClassSubject.get(String(classSubject.id)) || [];

      const assessments = rows
        .map((row) => ({
          assessmentId: row.assessmentId,
          title: row.assessment.title,
          type: row.assessment.type,
          weightage: toNumberOrNull(row.assessment.weightage),
          finalMarks: Number(row.finalMarks),
          totalMarks: Number(row.totalMarks),
          percentage: toNumberOrNull(row.percentage),
          dueAt: row.assessment.dueAt,
        }))
        .sort(
          (a, b) =>
            new Date(a.dueAt || 0).getTime() - new Date(b.dueAt || 0).getTime()
        );

      const grade = computeSubjectGrade(
        assessments
          .filter((item) => item.percentage !== null)
          .map((item) => ({
            percentage: item.percentage,
            weightage: item.weightage,
          }))
      );

      return {
        classSubjectId: classSubject.id,
        subject: classSubject.subject,
        class: classSubject.class,
        teacher: classSubject.teacher,
        ...grade,
        assessments,
      };
    })
    .sort((a, b) =>
      String(a.subject?.name || "").localeCompare(String(b.subject?.name || ""))
    );
};

// =====================================================
// TEACHER / ADMIN: GRADEBOOK OF ONE CLASS SUBJECT
// =====================================================

const loadGradebookClassSubject = async (currentUser, classSubjectId) => {
  const classSubject = await ClassSubject.findByPk(classSubjectId, {
    include: [
      {
        model: Class,
        as: "class",
        attributes: ["id", "name", "code", "schoolId"],
      },
      { model: Subject, as: "subject", attributes: ["id", "name", "code"] },
      {
        model: User,
        as: "teacher",
        attributes: ["id", "firstName", "lastName"],
      },
    ],
  });

  const notFound = () =>
    new AppError("Class subject not found.", 404, "CLASS_SUBJECT_NOT_FOUND");

  if (!classSubject || !classSubject.class) throw notFound();

  if (currentUser.role === "super_admin") return classSubject;

  // Doosre school ka: 404 (existence leak nahi)
  if (!sameId(classSubject.class.schoolId, currentUser.schoolId)) {
    throw notFound();
  }

  if (currentUser.role === "admin") return classSubject;

  if (currentUser.role === "teacher") {
    if (
      !sameId(classSubject.teacherId, currentUser.id) ||
      classSubject.status !== "active"
    ) {
      throw new AppError(
        "You can only view the gradebook of the subjects you teach.",
        403,
        "FORBIDDEN"
      );
    }

    return classSubject;
  }

  throw new AppError("Access denied.", 403, "ACCESS_DENIED");
};

const getClassSubjectGradebookService = async (
  currentUser,
  classSubjectId,
  query = {}
) => {
  const classSubject = await loadGradebookClassSubject(
    currentUser,
    classSubjectId
  );

  const list = parseListQuery(query);
  const page = list.page;
  const limit = query.limit === undefined ? 25 : list.limit;

  const assessments = await Assessment.findAll({
    where: {
      classSubjectId: classSubject.id,
      status: { [Op.in]: ["published", "closed", "archived"] },
    },
    attributes: ["id", "title", "type", "weightage", "totalMarks", "status"],
    order: [
      ["dueAt", "ASC NULLS LAST"],
      ["createdAt", "ASC"],
    ],
  });

  const enrollments = await StudentSubject.findAll({
    where: { classSubjectId: classSubject.id, status: "active" },
    include: [
      {
        model: User,
        as: "student",
        required: true,
        attributes: ["id", "firstName", "lastName", "email"],
        where: { role: "student", isActive: true },
      },
    ],
  });

  const assessmentIds = assessments.map((item) => item.id);

  const results = assessmentIds.length
    ? await AssessmentResult.findAll({
        where: {
          assessmentId: { [Op.in]: assessmentIds },
          status: "graded",
        },
        attributes: [
          "assessmentId",
          "studentId",
          "finalMarks",
          "totalMarks",
          "percentage",
          "isReleased",
        ],
        include: [currentAttemptInclude],
      })
    : [];

  const weightageById = new Map(
    assessments.map((item) => [String(item.id), toNumberOrNull(item.weightage)])
  );

  const byStudent = new Map();

  results.forEach((row) => {
    const key = String(row.studentId);

    if (!byStudent.has(key)) byStudent.set(key, new Map());

    byStudent.get(key).set(String(row.assessmentId), row);
  });

  const students = enrollments
    .map((enrollment) => {
      const student = enrollment.student;
      const mine = byStudent.get(String(student.id)) || new Map();
      const cells = {};
      const items = [];

      assessments.forEach((assessment) => {
        const row = mine.get(String(assessment.id));

        if (!row) return;

        const percentage = toNumberOrNull(row.percentage);

        cells[assessment.id] = {
          finalMarks: Number(row.finalMarks),
          totalMarks: Number(row.totalMarks),
          percentage,
          isReleased: row.isReleased,
        };

        if (percentage !== null) {
          items.push({
            percentage,
            weightage: weightageById.get(String(assessment.id)),
          });
        }
      });

      return {
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        cells,
        gradedCount: items.length,
        ...computeSubjectGrade(items),
      };
    })
    .sort((a, b) =>
      `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`)
    );

  // Summary poori class ki (search se nahi badalti)
  const graded = students.filter((item) => item.percentage !== null);

  const summary = {
    totalStudents: students.length,
    gradedStudents: graded.length,
    average: graded.length
      ? round2(graded.reduce((sum, item) => sum + item.percentage, 0) / graded.length)
      : null,
    highest: graded.length ? Math.max(...graded.map((item) => item.percentage)) : null,
    lowest: graded.length ? Math.min(...graded.map((item) => item.percentage)) : null,
    passRate: graded.length
      ? round2(
          (graded.filter((item) => item.isPassed).length / graded.length) * 100
        )
      : null,
  };

  const term = list.search.toLowerCase();

  const filtered = term
    ? students.filter((item) =>
        `${item.firstName} ${item.lastName} ${item.email}`
          .toLowerCase()
          .includes(term)
      )
    : students;

  const start = (page - 1) * limit;

  return {
    classSubject: {
      id: classSubject.id,
      status: classSubject.status,
      class: classSubject.class,
      subject: classSubject.subject,
      teacher: classSubject.teacher,
    },
    assessments: assessments.map((item) => ({
      id: item.id,
      title: item.title,
      type: item.type,
      status: item.status,
      weightage: toNumberOrNull(item.weightage),
      totalMarks: Number(item.totalMarks),
    })),
    students: filtered.slice(start, start + limit),
    pagination: buildPagination(page, limit, filtered.length),
    summary,
  };
};

module.exports = {
  computeSubjectGrade,
  getMyGradesService,
  getClassSubjectGradebookService,
};