// =====================================================
// GRADING SERVICE (teacher / admin side)
// =====================================================
// See submissions, grade written answers, give marks for
// file / project work, finalize results.
//
// How the marks fit together (per student result):
//   autoMarks    = marks from auto-graded questions
//   manualMarks  = marks from teacher-graded questions
//                  + fileMarks
//   fileMarks    = marks for the file / project work
//   final        = (auto + manual) - late penalty
//
// Rules:
//  - Only the CURRENT submitted attempt can be graded.
//  - Question marks are graded once per submission. Group
//    projects get different marks per member through
//    fileMarks (sent as "manualMarks" in the finalize body).
//  - A released result must be withdrawn before its marks
//    can be changed.
// =====================================================

const { Op } = require("sequelize");

const { sequelize } = require("../config/database");

const {
  AssessmentQuestion,
  AssessmentQuestionOption,
  AssessmentAttachment,
  AssessmentSubmission,
  AssessmentAnswer,
  AssessmentResult,
  AssessmentTarget,
  SubmissionFile,
  SubmissionContribution,
  ProjectGroup,
  User,
} = require("../models");

const AppError = require("../utils/AppError");
const access = require("../utils/assessmentAccess");
const { round2, sumAnswerMarks, buildResultNumbers } = require("../utils/assessmentGrading");
const { releaseResultRows } = require("./resultService");

const {
  MODES_WITH_QUESTIONS,
  MODES_WITH_FILES,
  toSubmissionSummary,
} = require("./submissionService");

const studentAttributes = ["id", "firstName", "lastName", "email"];

// =====================================================
// HELPERS
// =====================================================

const assertNotArchived = (assessment) => {
  if (assessment.status === "archived") {
    throw new AppError(
      "An archived assessment cannot be graded.",
      409,
      "ASSESSMENT_NOT_EDITABLE"
    );
  }
};

// The submission must belong to the assessment (never trust the
// id alone) and must be the current submitted attempt.
const loadSubmissionForGrading = async (
  currentUser,
  assessmentId,
  submissionId,
  { mustBeCurrent = true } = {}
) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  const submission = await AssessmentSubmission.findOne({
    where: { id: submissionId, assessmentId: assessment.id },
  });

  if (!submission) {
    throw new AppError(
      "Submission not found.",
      404,
      "SUBMISSION_NOT_FOUND"
    );
  }

  if (mustBeCurrent && submission.status !== "submitted") {
    throw new AppError(
      submission.status === "in_progress"
        ? "This attempt is still running and cannot be graded yet."
        : "This attempt was replaced by a newer one. Grade the latest attempt.",
      409,
      "SUBMISSION_NOT_GRADABLE"
    );
  }

  return { assessment, submission };
};

const assertNothingReleased = async (submissionId) => {
  const released = await AssessmentResult.count({
    where: { submissionId, isReleased: true },
  });

  if (released > 0) {
    throw new AppError(
      "A result of this submission is already released. Withdraw it before changing marks.",
      409,
      "RESULT_ALREADY_RELEASED"
    );
  }
};

const getQuestionSum = async (assessmentId) =>
  round2(
    Number(
      (await AssessmentQuestion.sum("marks", { where: { assessmentId } })) || 0
    )
  );

// Most marks the teacher can give for the file / project work
const getFileMarksCap = (assessment, questionSum) => {
  if (assessment.submissionMode === "file") {
    return Number(assessment.totalMarks);
  }

  if (assessment.submissionMode === "questions_and_file") {
    return Math.max(0, round2(Number(assessment.totalMarks) - questionSum));
  }

  return 0;
};

// Calculates the marks of all result rows of a submission again
// from the saved answers and each row's fileMarks.
const recalculateResults = async (assessment, submission, transaction) => {
  const usesQuestions = MODES_WITH_QUESTIONS.includes(
    assessment.submissionMode
  );

  const questions = usesQuestions
    ? await AssessmentQuestion.findAll({
        where: { assessmentId: assessment.id },
        include: [{ model: AssessmentQuestionOption, as: "options" }],
        transaction,
      })
    : [];

  const answers = await AssessmentAnswer.findAll({
    where: { submissionId: submission.id },
    transaction,
  });

  const sums = sumAnswerMarks(questions, answers);

  const results = await AssessmentResult.findAll({
    where: { submissionId: submission.id },
    transaction,
  });

  for (const result of results) {
    const numbers = buildResultNumbers({
      autoMarks: sums.autoMarks,
      manualMarks: sums.manualMarks + Number(result.fileMarks || 0),
      totalMarks: assessment.totalMarks,
      passingMarks: assessment.passingMarks,
      latePenaltyPercent: assessment.latePenaltyPercent,
      isLate: submission.isLate,
    });

    await result.update(numbers, { transaction });
  }

  return { sums, answers, results };
};

// pending → partially_graded → graded
const refreshGradingStatus = async (submission, transaction) => {
  const results = await AssessmentResult.findAll({
    where: { submissionId: submission.id },
    transaction,
  });

  const answers = await AssessmentAnswer.findAll({
    where: { submissionId: submission.id, gradingSource: "manual" },
    transaction,
  });

  const gradedCount = results.filter((r) => r.status === "graded").length;

  let status = "partially_graded";

  if (results.length > 0 && gradedCount === results.length) {
    status = "graded";
  } else if (gradedCount === 0 && answers.length === 0) {
    status = "pending";
  }

  await AssessmentSubmission.update(
    { gradingStatus: status },
    { where: { id: submission.id }, transaction }
  );

  return status;
};

// =====================================================
// LIST SUBMISSIONS
// =====================================================
// Default: the current submitted attempts. Use status
// "superseded" to see old attempts, "in_progress" to see who
// is working right now.
// =====================================================

const listSubmissionsService = async (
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

  const where = {
    assessmentId: assessment.id,
    status: query.status || "submitted",
  };

  if (query.gradingStatus) where.gradingStatus = query.gradingStatus;
  if (query.studentId) where.studentId = query.studentId;
  if (query.groupId) where.groupId = query.groupId;

  const { rows, count } = await AssessmentSubmission.findAndCountAll({
    where,
    include: [
      { model: User, as: "student", attributes: studentAttributes },
      { model: ProjectGroup, as: "group", attributes: ["id", "name"] },
      {
        model: AssessmentResult,
        as: "results",
        required: false,
        include: [
          { model: User, as: "student", attributes: studentAttributes },
        ],
      },
    ],
    order: [["submittedAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  return {
    items: rows.map((row) => row.toJSON()),
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.max(1, Math.ceil(count / limit)),
    },
  };
};

// =====================================================
// GRADING OVERVIEW (who submitted, who did not)
// =====================================================

const getGradingOverviewService = async (currentUser, assessmentId) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  const submissions = await AssessmentSubmission.findAll({
    where: { assessmentId: assessment.id },
    attributes: [
      "id",
      "studentId",
      "groupId",
      "status",
      "gradingStatus",
      "isLate",
      "autoSubmitted",
    ],
  });

  const current = submissions.filter((s) => s.status === "submitted");

  const overview = {
    assessmentId: assessment.id,
    audienceType: assessment.audienceType,
    inProgress: submissions.filter((s) => s.status === "in_progress").length,
    submitted: current.length,
    late: current.filter((s) => s.isLate).length,
    autoSubmitted: current.filter((s) => s.autoSubmitted).length,
    graded: current.filter((s) => s.gradingStatus === "graded").length,
    partiallyGraded: current.filter(
      (s) => s.gradingStatus === "partially_graded"
    ).length,
    waitingForGrading: current.filter((s) => s.gradingStatus === "pending")
      .length,
  };

  if (assessment.audienceType === "groups") {
    const targets = await AssessmentTarget.findAll({
      where: { assessmentId: assessment.id, targetType: "group" },
      attributes: ["groupId"],
    });

    const submittedGroups = new Set(
      submissions
        .filter((s) => s.status !== "in_progress" && s.groupId)
        .map((s) => String(s.groupId))
    );

    const missing = targets
      .map((t) => String(t.groupId))
      .filter((id) => !submittedGroups.has(id));

    overview.expected = targets.length;
    overview.notSubmittedGroups =
      missing.length > 0
        ? await ProjectGroup.findAll({
            where: { id: { [Op.in]: missing } },
            attributes: ["id", "name"],
          })
        : [];

    return overview;
  }

  const eligibleIds = await access.getEligibleStudentIds(assessment);

  const doneStudents = new Set(
    submissions
      .filter((s) => s.status !== "in_progress")
      .map((s) => String(s.studentId))
  );

  const missing = eligibleIds.filter((id) => !doneStudents.has(String(id)));

  overview.expected = eligibleIds.length;
  overview.notSubmittedStudents =
    missing.length > 0
      ? await User.findAll({
          where: { id: { [Op.in]: missing.slice(0, 500) } },
          attributes: studentAttributes,
        })
      : [];

  return overview;
};

// =====================================================
// ONE SUBMISSION IN FULL (for the grading screen)
// =====================================================

const getSubmissionForGradingService = async (
  currentUser,
  assessmentId,
  submissionId
) => {
  const { assessment, submission } = await loadSubmissionForGrading(
    currentUser,
    assessmentId,
    submissionId,
    { mustBeCurrent: false }
  );

  const usesQuestions = MODES_WITH_QUESTIONS.includes(
    assessment.submissionMode
  );

  const [owner, group, questions, answers, files, contributions, results, history] =
    await Promise.all([
      User.findByPk(submission.studentId, { attributes: studentAttributes }),

      submission.groupId
        ? ProjectGroup.findByPk(submission.groupId, {
            attributes: ["id", "name"],
          })
        : null,

      usesQuestions
        ? AssessmentQuestion.findAll({
            where: { assessmentId: assessment.id },
            include: [
              { model: AssessmentQuestionOption, as: "options" },
              { model: AssessmentAttachment, as: "attachments" },
            ],
            order: [
              ["orderIndex", "ASC"],
              [
                { model: AssessmentQuestionOption, as: "options" },
                "orderIndex",
                "ASC",
              ],
            ],
          })
        : [],

      AssessmentAnswer.findAll({ where: { submissionId: submission.id } }),

      SubmissionFile.findAll({
        where: { submissionId: submission.id },
        order: [["createdAt", "ASC"]],
      }),

      SubmissionContribution.findAll({
        where: { submissionId: submission.id },
        include: [
          { model: User, as: "student", attributes: studentAttributes },
        ],
      }),

      AssessmentResult.findAll({
        where: { submissionId: submission.id },
        include: [
          { model: User, as: "student", attributes: studentAttributes },
        ],
      }),

      AssessmentSubmission.findAll({
        where: submission.groupId
          ? { assessmentId: assessment.id, groupId: submission.groupId }
          : {
              assessmentId: assessment.id,
              studentId: submission.studentId,
              groupId: null,
            },
        order: [["attemptNumber", "DESC"]],
      }),
    ]);

  const fileMarksCap = getFileMarksCap(
    assessment,
    questions.reduce((sum, q) => sum + Number(q.marks), 0)
  );

  return {
    assessment: {
      id: assessment.id,
      title: assessment.title,
      type: assessment.type,
      submissionMode: assessment.submissionMode,
      totalMarks: assessment.totalMarks,
      passingMarks: assessment.passingMarks,
      latePenaltyPercent: assessment.latePenaltyPercent,
      isGroupSubmission: assessment.isGroupSubmission,
      resultReleaseMode: assessment.resultReleaseMode,
      fileMarksCap,
    },
    submission: {
      ...toSubmissionSummary(submission),
      textResponse: submission.textResponse,
      student: owner,
      group,
    },
    questions,
    answers,
    files,
    contributions,
    results,
    history: history.map(toSubmissionSummary),
  };
};

// =====================================================
// GRADE ANSWERS (marks per question)
// =====================================================
// Used for written / file questions. A teacher may also
// correct an auto-graded answer (for example a short answer
// with a spelling mistake): the answer then counts as manual.
// =====================================================

const gradeAnswersService = async (
  currentUser,
  assessmentId,
  submissionId,
  data
) => {
  const { assessment, submission } = await loadSubmissionForGrading(
    currentUser,
    assessmentId,
    submissionId
  );

  assertNotArchived(assessment);

  if (!MODES_WITH_QUESTIONS.includes(assessment.submissionMode)) {
    throw new AppError(
      "This assessment has no questions to grade.",
      400,
      "NO_QUESTIONS"
    );
  }

  await assertNothingReleased(submission.id);

  const questions = await AssessmentQuestion.findAll({
    where: { assessmentId: assessment.id },
  });

  const questionById = new Map(questions.map((q) => [String(q.id), q]));

  for (const entry of data.answers) {
    const question = questionById.get(String(entry.questionId));

    if (!question) {
      throw new AppError(
        "A question does not belong to this assessment.",
        400,
        "INVALID_QUESTION"
      );
    }

    if (entry.marksAwarded > Number(question.marks)) {
      throw new AppError(
        `Marks for a question cannot be more than ${Number(question.marks)}.`,
        400,
        "MARKS_TOO_HIGH"
      );
    }
  }

  const now = new Date();

  await sequelize.transaction(async (transaction) => {
    for (const entry of data.answers) {
      const row = await AssessmentAnswer.findOne({
        where: { submissionId: submission.id, questionId: entry.questionId },
        transaction,
      });

      const values = {
        marksAwarded: entry.marksAwarded,
        feedback:
          entry.feedback !== undefined
            ? entry.feedback
            : row
            ? row.feedback
            : null,
        gradingSource: "manual",
        gradedBy: currentUser.id,
        gradedAt: now,
        isCorrect: null,
      };

      if (row) {
        await row.update(values, { transaction });
      } else {
        await AssessmentAnswer.create(
          {
            submissionId: submission.id,
            questionId: entry.questionId,
            ...values,
          },
          { transaction }
        );
      }
    }

    await recalculateResults(assessment, submission, transaction);
    await refreshGradingStatus(submission, transaction);
  });

  return getSubmissionForGradingService(
    currentUser,
    assessment.id,
    submission.id
  );
};

// =====================================================
// FINALIZE RESULTS
// =====================================================
// results (optional list, one entry per student):
//   studentId
//   manualMarks → marks for the FILE / PROJECT work
//   feedback, grade
// Without a list every result that is not released is
// finalized as it is (a file-only work then needs marks, so
// the list is required there).
// =====================================================

const finalizeSubmissionService = async (
  currentUser,
  assessmentId,
  submissionId,
  data = {}
) => {
  const { assessment, submission } = await loadSubmissionForGrading(
    currentUser,
    assessmentId,
    submissionId
  );

  assertNotArchived(assessment);

  const results = await AssessmentResult.findAll({
    where: { submissionId: submission.id },
  });

  if (results.length === 0) {
    throw new AppError(
      "This submission has no result rows.",
      409,
      "NO_RESULTS"
    );
  }

  const entries = data.results || [];
  const entryByStudent = new Map(
    entries.map((entry) => [String(entry.studentId), entry])
  );

  for (const studentId of entryByStudent.keys()) {
    if (!results.some((r) => String(r.studentId) === studentId)) {
      throw new AppError(
        "A student in the list is not part of this submission.",
        400,
        "STUDENT_NOT_IN_SUBMISSION"
      );
    }
  }

  const targets =
    entries.length > 0
      ? results.filter((r) => entryByStudent.has(String(r.studentId)))
      : results.filter((r) => !r.isReleased);

  if (targets.length === 0 || targets.some((r) => r.isReleased)) {
    throw new AppError(
      "A result is already released. Withdraw it before changing marks.",
      409,
      "RESULT_ALREADY_RELEASED"
    );
  }

  // ---------- written answers must have marks ----------
  const usesQuestions = MODES_WITH_QUESTIONS.includes(
    assessment.submissionMode
  );

  const questions = usesQuestions
    ? await AssessmentQuestion.findAll({
        where: { assessmentId: assessment.id },
        include: [{ model: AssessmentQuestionOption, as: "options" }],
      })
    : [];

  const answers = await AssessmentAnswer.findAll({
    where: { submissionId: submission.id },
  });

  const { pendingManualCount } = sumAnswerMarks(questions, answers);

  if (pendingManualCount > 0) {
    throw new AppError(
      `${pendingManualCount} answer(s) still need marks. Grade them first.`,
      409,
      "PENDING_MANUAL_ANSWERS"
    );
  }

  // ---------- file / project marks ----------
  const questionSum = questions.reduce(
    (sum, question) => sum + Number(question.marks),
    0
  );

  const cap = getFileMarksCap(assessment, questionSum);
  const usesFiles = MODES_WITH_FILES.includes(assessment.submissionMode);

  const plan = targets.map((result) => {
    const entry = entryByStudent.get(String(result.studentId)) || {};
    const given = entry.manualMarks;

    if (given !== undefined) {
      if (!usesFiles) {
        throw new AppError(
          "This assessment has no file work, so manualMarks is not allowed.",
          400,
          "FILE_MARKS_NOT_ALLOWED"
        );
      }

      if (given > cap) {
        throw new AppError(
          `Marks for the file work cannot be more than ${cap}.`,
          400,
          "FILE_MARKS_TOO_HIGH"
        );
      }
    } else if (usesFiles && cap > 0 && result.status !== "graded") {
      throw new AppError(
        "Enter the marks for the file work (manualMarks) for every student.",
        400,
        "FILE_MARKS_REQUIRED"
      );
    }

    return {
      result,
      entry,
      fileMarks: given !== undefined ? given : Number(result.fileMarks || 0),
    };
  });

  const now = new Date();

  await sequelize.transaction(async (transaction) => {
    const { sums } = await recalculateResults(
      assessment,
      submission,
      transaction
    );

    for (const { result, entry, fileMarks } of plan) {
      const numbers = buildResultNumbers({
        autoMarks: sums.autoMarks,
        manualMarks: sums.manualMarks + fileMarks,
        totalMarks: assessment.totalMarks,
        passingMarks: assessment.passingMarks,
        latePenaltyPercent: assessment.latePenaltyPercent,
        isLate: submission.isLate,
      });

      await result.update(
        {
          ...numbers,
          fileMarks,
          feedback:
            entry.feedback !== undefined ? entry.feedback : result.feedback,
          grade: entry.grade !== undefined ? entry.grade : result.grade,
          status: "graded",
          gradedBy: currentUser.id,
          gradedAt: now,
        },
        { transaction }
      );
    }

    await refreshGradingStatus(submission, transaction);
  });

  // Released automatically when the assessment is set to "auto"
  if (assessment.resultReleaseMode === "auto") {
    await releaseResultRows(
      assessment,
      plan.map((item) => item.result),
      null,
      now
    );
  }

  return getSubmissionForGradingService(
    currentUser,
    assessment.id,
    submission.id
  );
};

module.exports = {
  getFileMarksCap,
  listSubmissionsService,
  getGradingOverviewService,
  getSubmissionForGradingService,
  gradeAnswersService,
  finalizeSubmissionService,
};