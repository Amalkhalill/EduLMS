// =====================================================
// RESULT SERVICE
// =====================================================
// Release / withdraw results, the teacher's result table
// with statistics, and the student's own released results.
//
// A student sees marks and feedback ONLY when the result
// row has isReleased = true. Only graded results can be
// released. Only the CURRENT (latest submitted) attempt is
// part of release / withdraw / statistics. Older attempts
// stay as history.
// =====================================================

const { Op } = require("sequelize");

const {
  Assessment,
  AssessmentSubmission,
  AssessmentResult,
  ClassSubject,
  Class,
  Subject,
  User,
} = require("../models");

const AppError = require("../utils/AppError");
const access = require("../utils/assessmentAccess");
const notifier = require("../utils/assessmentNotifier");
const { round2 } = require("../utils/assessmentGrading");

const studentAttributes = ["id", "firstName", "lastName", "email"];

// =====================================================
// HELPERS
// =====================================================

const getCurrentSubmissionIds = async (assessmentId) => {
  const rows = await AssessmentSubmission.findAll({
    where: { assessmentId, status: "submitted" },
    attributes: ["id"],
  });

  return rows.map((row) => row.id);
};

// assessment.resultsReleased is true only when every result of
// the current submissions has been released.
const syncAssessmentReleaseFlag = async (assessment, now = new Date()) => {
  const submissionIds = await getCurrentSubmissionIds(assessment.id);

  let allReleased = false;

  if (submissionIds.length > 0) {
    const waiting = await AssessmentResult.count({
      where: {
        assessmentId: assessment.id,
        submissionId: { [Op.in]: submissionIds },
        isReleased: false,
      },
    });

    allReleased = waiting === 0;
  }

  if (allReleased && !assessment.resultsReleased) {
    await assessment.update({ resultsReleased: true, resultsReleasedAt: now });
  } else if (!allReleased && assessment.resultsReleased) {
    await assessment.update({ resultsReleased: false, resultsReleasedAt: null });
  }

  return allReleased;
};

// Release graded result rows and tell the students.
// releasedBy is null when the system releases automatically.
const releaseResultRows = async (
  assessment,
  results,
  releasedBy = null,
  now = new Date()
) => {
  if (results.length === 0) return { released: 0, allReleased: false };

  await AssessmentResult.update(
    { isReleased: true, releasedAt: now, releasedBy },
    { where: { id: { [Op.in]: results.map((result) => result.id) } } ,
   validate: false,}
  );

  const allReleased = await syncAssessmentReleaseFlag(assessment, now);

  await notifier.notifyResultsReleased(
    assessment,
    results.map((result) => String(result.studentId))
  );

  return { released: results.length, allReleased };
};

const assertNotArchived = (assessment) => {
  if (assessment.status === "archived") {
    throw new AppError(
      "Results of an archived assessment cannot be changed.",
      409,
      "ASSESSMENT_NOT_EDITABLE"
    );
  }
};

// =====================================================
// RELEASE
// =====================================================
// Without studentIds every graded result is released.
// Results that are not graded yet are skipped and counted.
// =====================================================

const releaseResultsService = async (
  currentUser,
  assessmentId,
  { studentIds } = {}
) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  assertNotArchived(assessment);

  const submissionIds = await getCurrentSubmissionIds(assessment.id);

  const where = {
    assessmentId: assessment.id,
    submissionId: { [Op.in]: submissionIds },
    isReleased: false,
  };

  if (studentIds && studentIds.length > 0) {
    where.studentId = { [Op.in]: studentIds };
  }

  const candidates =
    submissionIds.length > 0
      ? await AssessmentResult.findAll({ where })
      : [];

  const ready = candidates.filter((result) => result.status === "graded");
  const notGraded = candidates.length - ready.length;

  if (ready.length === 0) {
    throw new AppError(
      notGraded > 0
        ? `${notGraded} result(s) are not graded yet. Finish grading first.`
        : "There are no results to release.",
      400,
      "NOTHING_TO_RELEASE"
    );
  }

  const outcome = await releaseResultRows(
    assessment,
    ready,
    currentUser.id
  );

  return {
    released: outcome.released,
    skippedNotGraded: notGraded,
    allReleased: outcome.allReleased,
  };
};

// =====================================================
// WITHDRAW (hide released results again)
// =====================================================

const withdrawResultsService = async (
  currentUser,
  assessmentId,
  { studentIds } = {}
) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  assertNotArchived(assessment);

  const submissionIds = await getCurrentSubmissionIds(assessment.id);

  const where = {
    assessmentId: assessment.id,
    submissionId: { [Op.in]: submissionIds },
    isReleased: true,
  };

  if (studentIds && studentIds.length > 0) {
    where.studentId = { [Op.in]: studentIds };
  }

  const [withdrawn] =
  submissionIds.length > 0
    ? await AssessmentResult.update(
        { isReleased: false, releasedAt: null, releasedBy: null },
        { where, validate: false }
      )
    : [0];

  if (withdrawn === 0) {
    throw new AppError(
      "There are no released results to withdraw.",
      400,
      "NOTHING_TO_WITHDRAW"
    );
  }

  await syncAssessmentReleaseFlag(assessment);

  return { withdrawn };
};

// =====================================================
// TEACHER: RESULT TABLE + STATISTICS
// =====================================================

const getAssessmentResultsService = async (
  currentUser,
  assessmentId,
  query = {}
) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  const page = query.page || 1;
  const limit = query.limit || 20;

  const submissions = await AssessmentSubmission.findAll({
    where: { assessmentId: assessment.id, status: "submitted" },
    attributes: ["id", "groupId", "isLate", "autoSubmitted", "attemptNumber"],
  });

  const submissionById = new Map(submissions.map((s) => [String(s.id), s]));

  const results =
    submissions.length > 0
      ? await AssessmentResult.findAll({
          where: {
            assessmentId: assessment.id,
            submissionId: { [Op.in]: submissions.map((s) => s.id) },
          },
          include: [
            { model: User, as: "student", attributes: studentAttributes },
          ],
          limit: 5000,
        })
      : [];

  // ---------- statistics over ALL results, not only this page ----------
  const graded = results.filter((r) => r.status === "graded");
  const marks = graded.map((r) => Number(r.finalMarks));
  const decided = graded.filter(
    (r) => r.isPassed !== null && r.isPassed !== undefined
  );

  const statistics = {
    totalResults: results.length,
    graded: graded.length,
    pending: results.length - graded.length,
    released: results.filter((r) => r.isReleased).length,
    average: marks.length
      ? round2(marks.reduce((sum, mark) => sum + mark, 0) / marks.length)
      : null,
    highest: marks.length ? Math.max(...marks) : null,
    lowest: marks.length ? Math.min(...marks) : null,
    passed: decided.filter((r) => r.isPassed).length,
    failed: decided.filter((r) => !r.isPassed).length,
    passRate: decided.length
      ? round2(
          (decided.filter((r) => r.isPassed).length / decided.length) * 100
        )
      : null,
  };

  // ---------- page ----------
  const sorted = [...results].sort((a, b) => {
    const nameA = `${a.student?.lastName || ""} ${a.student?.firstName || ""}`;
    const nameB = `${b.student?.lastName || ""} ${b.student?.firstName || ""}`;

    return nameA.localeCompare(nameB);
  });

  const start = (page - 1) * limit;

  const items = sorted.slice(start, start + limit).map((result) => {
    const submission = submissionById.get(String(result.submissionId));

    return {
      ...result.toJSON(),
      groupId: submission ? submission.groupId : null,
      isLate: submission ? submission.isLate : false,
      autoSubmitted: submission ? submission.autoSubmitted : false,
      attemptNumber: submission ? submission.attemptNumber : null,
    };
  });

  return {
    assessment: {
      id: assessment.id,
      title: assessment.title,
      type: assessment.type,
      totalMarks: assessment.totalMarks,
      passingMarks: assessment.passingMarks,
      resultsReleased: assessment.resultsReleased,
      resultReleaseMode: assessment.resultReleaseMode,
    },
    statistics,
    items,
    pagination: {
      page,
      limit,
      total: results.length,
      totalPages: Math.max(1, Math.ceil(results.length / limit)),
    },
  };
};

// =====================================================
// STUDENT: MY RELEASED RESULTS (all assessments)
// =====================================================

const getMyResultsService = async (student, query = {}) => {
  if (student.role !== "student") {
    throw new AppError("Access denied.", 403, "ACCESS_DENIED");
  }

  const page = query.page || 1;
  const limit = query.limit || 20;

  const { rows, count } = await AssessmentResult.findAndCountAll({
    where: { studentId: student.id, isReleased: true },
    include: [
      {
        model: Assessment,
        as: "assessment",
        attributes: ["id", "title", "type", "totalMarks", "dueAt"],
        include: [
          {
            model: ClassSubject,
            as: "classSubject",
            attributes: ["id"],
            include: [
              { model: Class, as: "class", attributes: ["id", "name", "code"] },
              {
                model: Subject,
                as: "subject",
                attributes: ["id", "name", "code"],
              },
            ],
          },
        ],
      },
      {
        model: AssessmentSubmission,
        as: "submission",
        attributes: ["id", "attemptNumber", "status", "submittedAt", "isLate"],
      },
    ],
    order: [["releasedAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  return {
    items: rows.map((result) => ({
      id: result.id,
      assessmentId: result.assessmentId,
      submissionId: result.submissionId,
      finalMarks: result.finalMarks,
      totalMarks: result.totalMarks,
      percentage: result.percentage,
      isPassed: result.isPassed,
      grade: result.grade,
      feedback: result.feedback,
      releasedAt: result.releasedAt,
      assessment: result.assessment || null,
      submission: result.submission || null,
    })),
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.max(1, Math.ceil(count / limit)),
    },
  };
};

module.exports = {
  releaseResultRows,
  syncAssessmentReleaseFlag,
  releaseResultsService,
  withdrawResultsService,
  getAssessmentResultsService,
  getMyResultsService,
};