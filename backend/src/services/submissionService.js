// =====================================================
// SUBMISSION SERVICE (student side)
// =====================================================
// Start an attempt, save answers, submit, and look at your
// own work. One AssessmentSubmission row = one attempt.
//
// Key rules:
//  - Time is decided by the SERVER (expiresAt, deadlines).
//  - An attempt that runs out of time (or whose assessment
//    closes) is submitted automatically, with the answers
//    that were saved.
//  - Quiz / exam: new attempt = retake, up to maxAttempts.
//    Assignment / project: new attempt = resubmission, only
//    when allowResubmission is on, up to maxAttempts.
//  - When a newer attempt is submitted, the older submitted
//    one becomes "superseded" (kept as history).
//  - Group projects: ONE submission per group, any active
//    member can work on it. Every member gets his own result
//    row, so grading can be individual.
//  - The answer key never reaches the student before the
//    result is released (and only if showCorrectAnswers).
// =====================================================

const { Op } = require("sequelize");

const { sequelize } = require("../config/database");

const {
  Assessment,
  AssessmentQuestion,
  AssessmentQuestionOption,
  AssessmentAttachment,
  AssessmentSubmission,
  AssessmentAnswer,
  AssessmentResult,
  SubmissionFile,
  SubmissionContribution,
  ProjectGroupMember,
  ClassSubject,
  User,
} = require("../models");

const AppError = require("../utils/AppError");
const notifier = require("../utils/assessmentNotifier");
const { loadAssessmentForStudent } = require("./assessmentService");

const {
  SUBMIT_GRACE_SECONDS,
  getWindowState,
  getHardDeadline,
  canAcceptWork,
  computeExpiresAt,
  isSubmissionExpired,
  getRemainingSeconds,
  isLateSubmission,
} = require("../utils/assessmentTime");

const {
  isAutoGradable,
  gradeAnswer,
  sumAnswerMarks,
  buildResultNumbers,
} = require("../utils/assessmentGrading");

const {
  toStudentAssessment,
  toStudentQuestion,
  orderForSubmission,
} = require("../utils/assessmentSerializer");

const MODES_WITH_QUESTIONS = ["questions", "questions_and_file"];
const MODES_WITH_FILES = ["file", "questions_and_file"];
const CHOICE_TYPES = ["mcq_single", "mcq_multiple", "true_false"];
const RETAKE_TYPES = ["quiz", "exam"];

// =====================================================
// SMALL HELPERS
// =====================================================

const toSubmissionSummary = (submission) => ({
  id: submission.id,
  attemptNumber: submission.attemptNumber,
  status: submission.status,
  startedAt: submission.startedAt,
  submittedAt: submission.submittedAt,
  autoSubmitted: submission.autoSubmitted,
  isLate: submission.isLate,
  gradingStatus: submission.gradingStatus,
});

const toFileView = (file) => ({
  id: file.id,
  questionId: file.questionId,
  originalName: file.originalName,
  mimeType: file.mimeType,
  sizeBytes: file.sizeBytes,
  fileUrl: file.fileUrl,
  createdAt: file.createdAt,
});

const toReleasedResult = (result) => ({
  id: result.id,
  submissionId: result.submissionId,
  finalMarks: result.finalMarks,
  totalMarks: result.totalMarks,
  percentage: result.percentage,
  isPassed: result.isPassed,
  grade: result.grade,
  feedback: result.feedback,
  releasedAt: result.releasedAt,
});

const ownerWhereFromSubmission = (submission) =>
  submission.groupId
    ? { assessmentId: submission.assessmentId, groupId: submission.groupId }
    : {
      assessmentId: submission.assessmentId,
      studentId: submission.studentId,
      groupId: null,
    };

const hasAnswerContent = (answer) =>
  (Array.isArray(answer.selectedOptionIds) &&
    answer.selectedOptionIds.length > 0) ||
  (typeof answer.answerText === "string" && answer.answerText.trim() !== "");

const assertWindowOpen = (windowState) => {
  if (canAcceptWork(windowState)) return;

  if (windowState === "not_started") {
    throw new AppError(
      "This assessment has not started yet.",
      409,
      "ASSESSMENT_NOT_STARTED"
    );
  }

  if (windowState === "closed") {
    throw new AppError(
      "This assessment is closed.",
      409,
      "ASSESSMENT_CLOSED"
    );
  }

  throw new AppError("Assessment not found.", 404, "ASSESSMENT_NOT_FOUND");
};

// Can this student begin another attempt?
const assertCanStartNew = (assessment, rows) => {
  const used = rows.length;

  if (used === 0) return;

  if (used >= Number(assessment.maxAttempts)) {
    throw new AppError(
      "You have no attempts left for this assessment.",
      409,
      "NO_ATTEMPTS_LEFT"
    );
  }

  if (!RETAKE_TYPES.includes(assessment.type) && !assessment.allowResubmission) {
    throw new AppError(
      "Resubmission is not allowed for this assessment.",
      409,
      "RESUBMISSION_NOT_ALLOWED"
    );
  }
};

// =====================================================
// WHEN SHOULD AN ATTEMPT BE FINISHED BY THE SERVER?
// =====================================================

const shouldExpire = (submission, assessment, now) =>
  isSubmissionExpired(submission, now) ||
  ["closed", "archived"].includes(assessment.status) ||
  getWindowState(assessment, now) === "closed";

// The moment the work is counted as submitted.
// (the timer end, the deadline, or the time it was closed)
const getAutoSubmitTime = (submission, assessment, now) => {

  const times = [];

  if (submission.expiresAt) times.push(new Date(submission.expiresAt));

  const hard = getHardDeadline(assessment);
  if (hard) times.push(hard);

  if (["closed", "archived"].includes(assessment.status) && assessment.closedAt) {
    times.push(new Date(assessment.closedAt));
  }


  const past = times.filter((time) => time <= now).sort((a, b) => a - b);

  if (past.length === 0) return now;

  const started = new Date(submission.startedAt).getTime();

  return new Date(Math.max(past[0].getTime(), started));
};

const isEmptyAttempt = async (submission) => {
  const [answers, files] = await Promise.all([
    AssessmentAnswer.count({ where: { submissionId: submission.id } }),
    SubmissionFile.count({ where: { submissionId: submission.id } }),
  ]);

  return (
    answers === 0 &&
    files === 0 &&
    !(submission.textResponse && submission.textResponse.trim())
  );
};

// =====================================================
// FINISH AN ATTEMPT (submit + auto grade + create results)
// =====================================================

const finalizeAttempt = async ({
  submission,
  assessment,
  auto = false,
  now = new Date(),
}) => {
  const submittedAt = auto
    ? getAutoSubmitTime(submission, assessment, now)
    : now;

  const isLate = isLateSubmission(assessment, submittedAt);

  const usesQuestions = MODES_WITH_QUESTIONS.includes(
    assessment.submissionMode
  );

  const outcome = await sequelize.transaction(async (transaction) => {
    // Only one request can move it from in_progress to submitted.
    const [changed] = await AssessmentSubmission.update(
      {
        status: "submitted",
        submittedAt,
        autoSubmitted: auto,
        isLate,
      },
      { where: { id: submission.id, status: "in_progress" }, transaction }
    );

    if (changed !== 1) return null;

    // Older submitted attempts of the same owner become history.
    await AssessmentSubmission.update(
      { status: "superseded" },
      {
        where: {
          ...ownerWhereFromSubmission(submission),
          status: "submitted",
          id: { [Op.ne]: submission.id },
        },
        transaction,
      }
    );

    // ---------- auto grading ----------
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

    const files = await SubmissionFile.findAll({
      where: { submissionId: submission.id },
      transaction,
    });

    const answerByQuestion = new Map(
      answers.map((answer) => [String(answer.questionId), answer])
    );

    for (const question of questions) {
      const answer = answerByQuestion.get(String(question.id));
      const grade = gradeAnswer(question, answer);

      if (grade.autoGraded) {
        const values = {
          marksAwarded: grade.marksAwarded,
          isCorrect: grade.isCorrect,
          gradingSource: "auto",
          gradedAt: submittedAt,
        };

        if (answer) {
          await answer.update(values, { transaction });
        } else {
          await AssessmentAnswer.create(
            { submissionId: submission.id, questionId: question.id, ...values },
            { transaction }
          );
        }
      } else if (
        !answer &&
        question.type === "file_upload" &&
        files.some((file) => String(file.questionId) === String(question.id))
      ) {
        // A teacher has to grade the uploaded file
        await AssessmentAnswer.create(
          { submissionId: submission.id, questionId: question.id },
          { transaction }
        );
      }
    }

    const gradedAnswers = await AssessmentAnswer.findAll({
      where: { submissionId: submission.id },
      transaction,
    });

    const sums = sumAnswerMarks(questions, gradedAnswers);

    // A teacher is needed for files and for written answers.
    const needsManual =
      assessment.submissionMode !== "questions" ||
      sums.pendingManualCount > 0;

    const numbers = buildResultNumbers({
      autoMarks: sums.autoMarks,
      manualMarks: sums.manualMarks,
      totalMarks: assessment.totalMarks,
      passingMarks: assessment.passingMarks,
      latePenaltyPercent: assessment.latePenaltyPercent,
      isLate,
    });

    // ---------- who gets a result row ----------
    const recipientIds = submission.groupId
      ? (
        await ProjectGroupMember.findAll({
          where: { groupId: submission.groupId, status: "active" },
          attributes: ["studentId"],
          transaction,
        })
      ).map((member) => String(member.studentId))
      : [String(submission.studentId)];

    const autoRelease =
      !needsManual && assessment.resultReleaseMode === "auto";

    await AssessmentResult.bulkCreate(
      recipientIds.map((studentId) => ({
        schoolId: assessment.schoolId,
        assessmentId: assessment.id,
        submissionId: submission.id,
        studentId,
        ...numbers,
        status: needsManual ? "pending" : "graded",
        gradedAt: needsManual ? null : submittedAt,
        isReleased: autoRelease,
        releasedAt: autoRelease ? now : null,
      })),
      { transaction }
    );

    await AssessmentSubmission.update(
      { gradingStatus: needsManual ? "pending" : "graded" },
      { where: { id: submission.id }, transaction }
    );

    return { recipientIds, autoRelease };
  });

  if (!outcome) return null;

  // ---------- notifications (never block the submit) ----------
  const [classSubject, submitter] = await Promise.all([
    ClassSubject.findByPk(assessment.classSubjectId, {
      attributes: ["teacherId"],
    }),
    User.findByPk(submission.studentId, {
      attributes: ["id", "firstName", "lastName"],
    }),
  ]);

  await notifier.notifySubmissionReceived({
    assessment,
    teacherId: classSubject ? classSubject.teacherId : null,
    submitterId: submission.studentId,
    submitterName: submitter
      ? `${submitter.firstName} ${submitter.lastName}`
      : null,
    isLate,
  });

  if (outcome.autoRelease) {
    await notifier.notifyResultsReleased(assessment, outcome.recipientIds);
  }

  return AssessmentSubmission.findByPk(submission.id);
};

// Finish by the server (time over / assessment closed).
const autoFinalize = async (submission, assessment, now = new Date()) => {
  // A resubmission nobody touched is thrown away, so the earlier
  // good submission stays. Quiz / exam attempts are never thrown
  // away: starting one uses up an attempt.
  if (!RETAKE_TYPES.includes(assessment.type)) {
    if (await isEmptyAttempt(submission)) {
      const previous = await AssessmentSubmission.count({
        where: { ...ownerWhereFromSubmission(submission), status: "submitted" },
      });

      if (previous > 0) {
        await submission.destroy();
        return { submission: null, discarded: true };
      }
    }
  }

  const done = await finalizeAttempt({
    submission,
    assessment,
    auto: true,
    now,
  });

  return { submission: done, discarded: false };
};

// =====================================================
// ONE ACTIVE LOCKED ATTEMPT PER STUDENT
// =====================================================
const LOCKED_ATTEMPT_MESSAGE =
  "You must finish your current locked assessment before starting another one.";

const assertNoOtherLockedAttempt = async (ctx) => {
  const other = await AssessmentSubmission.findOne({
    where: {
      studentId: ctx.student.id,
      status: "in_progress",
      dashboardLocked: true,
      assessmentId: { [Op.ne]: ctx.assessment.id },
    },
    include: [{ model: Assessment, as: "assessment", required: true }],
  });

  if (!other) return;

  // Its time may be over already: finalize it, then the lock is free.
  if (shouldExpire(other, other.assessment, ctx.now)) {
    await autoFinalize(other, other.assessment, ctx.now);
    return;
  }

  throw new AppError(
    `${LOCKED_ATTEMPT_MESSAGE} ("${other.assessment.title}")`,
    409,
    "ACTIVE_LOCKED_ATTEMPT_EXISTS"
  );
};

// =====================================================
// DASHBOARD LOCK STATUS (the backend is the only source of truth)
// =====================================================
// locked = this student has an in_progress attempt that started with the lock.
// If its time is over, the backend finalizes it FIRST, then unlocks.
// If finalizing fails, the student stays locked and it is retried on the next request.
const getDashboardLockService = async (student) => {
  if (!student || student.role !== "student") return { locked: false };

  const now = new Date();

  const row = await AssessmentSubmission.findOne({
    where: {
      studentId: student.id,
      status: "in_progress",
      dashboardLocked: true,
    },
    include: [{ model: Assessment, as: "assessment", required: true }],
  });

  if (!row) return { locked: false };

  const view = (extra = {}) => ({
    locked: true,
    assessmentId: row.assessmentId,
    submissionId: row.id,
    title: row.assessment.title,
    expiresAt: row.expiresAt,
    remainingSeconds: getRemainingSeconds(row, now),
    ...extra,
  });

  if (!shouldExpire(row, row.assessment, now)) return view();

  try {
    await autoFinalize(row, row.assessment, now);

    return { locked: false };
  } catch (error) {
    console.error("[DASHBOARD LOCK] Could not finalize attempt:", row.id, error.message);

    return view({ finalizing: true });
  }
};

// =====================================================
// OWNER CONTEXT (who is working, which attempts exist)
// =====================================================

const loadOwnerContext = async (student, assessmentId) => {
  const now = new Date();

  const base = await loadAssessmentForStudent(student, assessmentId);
  const { assessment, eligibility } = base;

  const isGroup =
    assessment.audienceType === "groups" && !!eligibility.groupId;

  const ownerWhere = isGroup
    ? { assessmentId: assessment.id, groupId: eligibility.groupId }
    : { assessmentId: assessment.id, studentId: student.id, groupId: null };

  const load = () =>
    AssessmentSubmission.findAll({
      where: ownerWhere,
      order: [["attemptNumber", "DESC"]],
    });

  let rows = await load();
  let inProgress = rows.find((row) => row.status === "in_progress") || null;
  let expiredNow = false;
  let justExpired = null;

  if (inProgress && shouldExpire(inProgress, assessment, now)) {
    const result = await autoFinalize(inProgress, assessment, now);

    expiredNow = true;
    justExpired = result.submission;
    inProgress = null;
    rows = await load();
  }

  return {
    ...base,
    student,
    now,
    isGroup,
    ownerWhere,
    rows,
    inProgress,
    expiredNow,
    justExpired,
  };
};

const requireInProgress = (ctx) => {
  if (ctx.inProgress) return ctx.inProgress;

  if (ctx.expiredNow) {
    throw new AppError(
      "Time is over. Your saved answers were submitted automatically.",
      409,
      "ATTEMPT_EXPIRED"
    );
  }

  throw new AppError(
    "You have not started this assessment.",
    409,
    "NO_ATTEMPT_IN_PROGRESS"
  );
};

// Start a new attempt when none is running.
const getOrCreateAttempt = async (ctx) => {
  if (ctx.inProgress) return ctx.inProgress;

  assertWindowOpen(ctx.windowState);
  assertCanStartNew(ctx.assessment, ctx.rows);

  // Group projects and projects never lock the dashboard.
  const lockEnabled =
    ctx.assessment.dashboardLockEnabled === true &&
    ctx.assessment.type !== "project" &&
    !ctx.isGroup;

  if (lockEnabled) await assertNoOtherLockedAttempt(ctx);

  const now = new Date();
  const lastNumber = ctx.rows.length > 0 ? ctx.rows[0].attemptNumber : 0;

  try {
    return await AssessmentSubmission.create({
      schoolId: ctx.assessment.schoolId,
      assessmentId: ctx.assessment.id,
      studentId: ctx.student.id,
      groupId: ctx.isGroup ? ctx.eligibility.groupId : null,
      attemptNumber: lastNumber + 1,
      status: "in_progress",
      startedAt: now,
      expiresAt: computeExpiresAt(ctx.assessment, now),
      dashboardLocked: lockEnabled,
    });
  } catch (error) {
    if (error.name !== "SequelizeUniqueConstraintError") throw error;

    const constraint = error.parent?.constraint || error.original?.constraint || "";

    // Two requests tried to start two locked attempts at the same time.
    if (constraint === "assessment_submissions_one_locked_active_per_student") {
      throw new AppError(LOCKED_ATTEMPT_MESSAGE, 409, "ACTIVE_LOCKED_ATTEMPT_EXISTS");
    }

    // Two requests tried to start the SAME attempt: resume the one that won.
    const existing = await AssessmentSubmission.findOne({
      where: { ...ctx.ownerWhere, status: "in_progress" },
    });

    if (existing) return existing;

    throw error;
  }
};

// =====================================================
// WHAT THE STUDENT SEES WHILE WORKING
// =====================================================

const buildAssessmentView = (assessment) => {
  const plain = assessment.toJSON();

  const view = toStudentAssessment({ ...plain, classSubject: undefined });

  view.status = assessment.status;

  return view;
};

const toQuestionView = (
  question,
  submission,
  assessment,
  reveal = false,
  revealExplanations = false
) => {
  const plain = question.toJSON();

  const shuffle =
    assessment.shuffleOptions && plain.type !== "true_false";

  plain.options = orderForSubmission(
    plain.options || [],
    `${submission.id}:${plain.id}`,
    shuffle
  );

  plain.attachments = (plain.attachments || []).map((attachment) => ({
    id: attachment.id,
    originalName: attachment.originalName,
    mimeType: attachment.mimeType,
    sizeBytes: attachment.sizeBytes,
    fileUrl: attachment.fileUrl,
  }));

  return toStudentQuestion(plain, {
    revealAnswers: reveal,
    revealExplanations,
  });
};

const loadQuestionsWithOptions = (assessmentId) =>
  AssessmentQuestion.findAll({
    where: { assessmentId },
    include: [
      { model: AssessmentQuestionOption, as: "options" },
      { model: AssessmentAttachment, as: "attachments" },
    ],
    order: [["orderIndex", "ASC"]],
  });

const buildAttemptView = async (ctx, submission, now = new Date()) => {
  const { assessment } = ctx;

  const usesQuestions = MODES_WITH_QUESTIONS.includes(
    assessment.submissionMode
  );

  const [questions, answers, files, contributions, members] =
    await Promise.all([
      usesQuestions ? loadQuestionsWithOptions(assessment.id) : [],

      AssessmentAnswer.findAll({ where: { submissionId: submission.id } }),

      SubmissionFile.findAll({
        where: { submissionId: submission.id },
        order: [["createdAt", "ASC"]],
      }),

      ctx.isGroup
        ? SubmissionContribution.findAll({
          where: { submissionId: submission.id },
        })
        : [],

      ctx.isGroup
        ? ProjectGroupMember.findAll({
          where: { groupId: ctx.eligibility.groupId, status: "active" },
          include: [
            {
              model: User,
              as: "student",
              attributes: ["id", "firstName", "lastName"],
            },
          ],
        })
        : [],
    ]);

  const ordered = orderForSubmission(
    questions,
    submission.id,
    assessment.shuffleQuestions
  );

  return {
    assessment: buildAssessmentView(assessment),
    attempt: {
      id: submission.id,
      attemptNumber: submission.attemptNumber,
      status: submission.status,
      startedAt: submission.startedAt,
      textResponse: submission.textResponse,
      isGroup: ctx.isGroup,
      groupId: ctx.isGroup ? ctx.eligibility.groupId : null,
    },
    timer: {
      serverTime: now,
      expiresAt: submission.expiresAt,
      remainingSeconds: getRemainingSeconds(submission, now),
    },
    questions: ordered.map((question) =>
      toQuestionView(question, submission, assessment)
    ),
    // Only what the student typed. No marks, no answer key.
    answers: answers.map((answer) => ({
      questionId: answer.questionId,
      selectedOptionIds: answer.selectedOptionIds,
      answerText: answer.answerText,
    })),
    files: files.map(toFileView),
    contributions: contributions.map((item) => ({
      studentId: item.studentId,
      description: item.description,
      contributionPercent: item.contributionPercent,
    })),
    members: members.map((member) => ({
      studentId: member.studentId,
      role: member.role,
      student: member.student || null,
    })),
  };
};

// =====================================================
// START / RESUME
// =====================================================

const startAttemptService = async (student, assessmentId) => {
  const ctx = await loadOwnerContext(student, assessmentId);

  const submission = await getOrCreateAttempt(ctx);

  return buildAttemptView(ctx, submission);
};

// Reload the running attempt (for example after a page refresh)
const getAttemptService = async (student, assessmentId) => {
  const ctx = await loadOwnerContext(student, assessmentId);

  if (!ctx.inProgress) {
    if (ctx.expiredNow) {
      return {
        autoSubmitted: true,
        submission: ctx.justExpired
          ? toSubmissionSummary(ctx.justExpired)
          : null,
        message:
          "Time is over. Your saved answers were submitted automatically.",
      };
    }

    throw new AppError(
      "You have not started this assessment.",
      404,
      "NO_ATTEMPT_IN_PROGRESS"
    );
  }

  return buildAttemptView(ctx, ctx.inProgress);
};

// =====================================================
// SAVE ANSWERS
// =====================================================

const validateAnswer = (question, answer) => {
  const selected = answer.selectedOptionIds;
  const hasText =
    typeof answer.answerText === "string" && answer.answerText.trim() !== "";

  if (question.type === "file_upload") {
    throw new AppError(
      "Upload a file for this question instead of typing an answer.",
      400,
      "USE_FILE_UPLOAD"
    );
  }

  if (CHOICE_TYPES.includes(question.type)) {
    if (hasText) {
      throw new AppError(
        "A choice question cannot have a typed answer.",
        400,
        "INVALID_ANSWER"
      );
    }

    if (selected !== undefined) {
      const optionIds = new Set(
        (question.options || []).map((option) => String(option.id))
      );

      if (!selected.every((id) => optionIds.has(String(id)))) {
        throw new AppError(
          "A selected option does not belong to this question.",
          400,
          "INVALID_OPTION"
        );
      }

      if (question.type !== "mcq_multiple" && selected.length > 1) {
        throw new AppError(
          "Select only one option for this question.",
          400,
          "TOO_MANY_OPTIONS"
        );
      }
    }

    return;
  }

  // short_answer / long_answer
  if (Array.isArray(selected) && selected.length > 0) {
    throw new AppError(
      "A written question cannot have selected options.",
      400,
      "INVALID_ANSWER"
    );
  }
};

// Saves answers (and the text response) of a running attempt.
const applyAnswers = async (ctx, submission, data, transaction) => {
  const { assessment } = ctx;
  const answers = data.answers || [];

  if (
    answers.length > 0 &&
    !MODES_WITH_QUESTIONS.includes(assessment.submissionMode)
  ) {
    throw new AppError(
      "This assessment has no questions.",
      400,
      "QUESTIONS_NOT_ALLOWED"
    );
  }

  if (
    data.textResponse !== undefined &&
    !MODES_WITH_FILES.includes(assessment.submissionMode)
  ) {
    throw new AppError(
      "A written response is not used by this assessment.",
      400,
      "TEXT_RESPONSE_NOT_ALLOWED"
    );
  }

  if (answers.length > 0) {
    const questions = await AssessmentQuestion.findAll({
      where: { assessmentId: assessment.id },
      include: [{ model: AssessmentQuestionOption, as: "options" }],
      transaction,
    });

    const questionById = new Map(
      questions.map((question) => [String(question.id), question])
    );

    const existing = await AssessmentAnswer.findAll({
      where: { submissionId: submission.id },
      transaction,
    });

    const existingByQuestion = new Map(
      existing.map((row) => [String(row.questionId), row])
    );

    for (const answer of answers) {
      const question = questionById.get(String(answer.questionId));

      if (!question) {
        throw new AppError(
          "A question does not belong to this assessment.",
          400,
          "INVALID_QUESTION"
        );
      }

      validateAnswer(question, answer);

      const row = existingByQuestion.get(String(question.id));

      const selected =
        answer.selectedOptionIds !== undefined
          ? answer.selectedOptionIds
          : row
            ? row.selectedOptionIds
            : null;

      const text =
        answer.answerText !== undefined
          ? answer.answerText
          : row
            ? row.answerText
            : null;

      const empty =
        (!selected || selected.length === 0) && !(text && text.trim());

      if (empty) {
        if (row) await row.destroy({ transaction });
        continue;
      }

      const values = {
        selectedOptionIds: selected && selected.length > 0 ? selected : null,
        answerText: text || null,
        // A changed answer must be graded again
        marksAwarded: null,
        isCorrect: null,
        gradingSource: null,
        gradedAt: null,
      };

      if (row) {
        await row.update(values, { transaction });
      } else {
        await AssessmentAnswer.create(
          { submissionId: submission.id, questionId: question.id, ...values },
          { transaction }
        );
      }
    }
  }

  if (data.textResponse !== undefined) {
    await submission.update(
      { textResponse: data.textResponse },
      { transaction }
    );
  }

  return answers.length;
};

const saveAnswersService = async (student, assessmentId, data) => {
  const ctx = await loadOwnerContext(student, assessmentId);
  const submission = requireInProgress(ctx);

  const saved = await sequelize.transaction((transaction) =>
    applyAnswers(ctx, submission, data, transaction)
  );

  const now = new Date();

  return {
    savedAt: now,
    answersSaved: saved,
    remainingSeconds: getRemainingSeconds(submission, now),
  };
};

// =====================================================
// SUBMIT
// =====================================================

const assertReadyToSubmit = async (ctx, submission) => {
  const { assessment } = ctx;
  const mode = assessment.submissionMode;

  const [questions, answers, files] = await Promise.all([
    MODES_WITH_QUESTIONS.includes(mode)
      ? AssessmentQuestion.findAll({ where: { assessmentId: assessment.id } })
      : [],
    AssessmentAnswer.findAll({ where: { submissionId: submission.id } }),
    SubmissionFile.findAll({ where: { submissionId: submission.id } }),
  ]);

  if (MODES_WITH_QUESTIONS.includes(mode)) {
    const answered = new Set(
      answers.filter(hasAnswerContent).map((a) => String(a.questionId))
    );

    files.forEach((file) => {
      if (file.questionId) answered.add(String(file.questionId));
    });

    const missing = questions.filter(
      (question) => question.isRequired && !answered.has(String(question.id))
    ).length;

    if (missing > 0) {
      throw new AppError(
        `Please answer all required questions (${missing} left).`,
        400,
        "REQUIRED_QUESTIONS_UNANSWERED"
      );
    }
  }

  if (MODES_WITH_FILES.includes(mode)) {
    const generalFiles = files.filter((file) => !file.questionId).length;

    if (generalFiles === 0 && !(submission.textResponse || "").trim()) {
      throw new AppError(
        "Upload at least one file or write a response before submitting.",
        400,
        "SUBMISSION_EMPTY"
      );
    }
  }

  if (ctx.isGroup) {
    const [members, contributions] = await Promise.all([
      ProjectGroupMember.findAll({
        where: { groupId: ctx.eligibility.groupId, status: "active" },
        attributes: ["studentId"],
      }),
      SubmissionContribution.findAll({
        where: { submissionId: submission.id },
        attributes: ["studentId"],
      }),
    ]);

    const done = new Set(contributions.map((c) => String(c.studentId)));
    const missing = members.filter((m) => !done.has(String(m.studentId)));

    if (missing.length > 0) {
      throw new AppError(
        `Add a contribution note for every group member (${missing.length} missing).`,
        400,
        "CONTRIBUTIONS_REQUIRED"
      );
    }
  }
};

const submitAttemptService = async (student, assessmentId, data = {}) => {
  const ctx = await loadOwnerContext(student, assessmentId);

  // Time ran out before this request arrived: the server has
  // already submitted the saved work. New answers are ignored.
  if (!ctx.inProgress) {
    if (ctx.expiredNow) {
      return {
        autoSubmitted: true,
        submission: ctx.justExpired
          ? toSubmissionSummary(ctx.justExpired)
          : null,
        message:
          "Time was over. Your saved answers were submitted automatically.",
      };
    }

    throw new AppError(
      "You have not started this assessment.",
      409,
      "NO_ATTEMPT_IN_PROGRESS"
    );
  }

  const submission = ctx.inProgress;

  if (
    (data.answers && data.answers.length > 0) ||
    data.textResponse !== undefined
  ) {
    await sequelize.transaction((transaction) =>
      applyAnswers(ctx, submission, data, transaction)
    );
  }

  await assertReadyToSubmit(ctx, submission);

  const done = await finalizeAttempt({
    submission,
    assessment: ctx.assessment,
    auto: false,
  });

  if (!done) {
    throw new AppError(
      "This attempt was already submitted.",
      409,
      "ALREADY_SUBMITTED"
    );
  }

  return {
    autoSubmitted: false,
    submission: toSubmissionSummary(done),
    message: "Submitted successfully.",
  };
};

// =====================================================
// LOOK AT MY OWN SUBMITTED WORK
// =====================================================
// Marks and feedback appear only after the result is released.
// Correct answers appear only when the teacher allowed it
// (showCorrectAnswers) and the result is released.
// =====================================================

const getMySubmissionService = async (
  student,
  assessmentId,
  submissionId = null
) => {
  const base = await loadAssessmentForStudent(student, assessmentId);
  const { assessment, eligibility } = base;

  const isGroup =
    assessment.audienceType === "groups" && !!eligibility.groupId;

  const ownerWhere = isGroup
    ? { assessmentId: assessment.id, groupId: eligibility.groupId }
    : { assessmentId: assessment.id, studentId: student.id, groupId: null };

  let submission = null;

  if (submissionId) {
    submission = await AssessmentSubmission.findOne({
      where: { ...ownerWhere, id: submissionId },
    });
  } else {
    const rows = await AssessmentSubmission.findAll({
      where: ownerWhere,
      order: [["attemptNumber", "DESC"]],
    });

    submission = rows.find((row) => row.status !== "in_progress") || null;
  }

  if (!submission) {
    throw new AppError(
      "Submission not found.",
      404,
      "SUBMISSION_NOT_FOUND"
    );
  }

  if (submission.status === "in_progress") {
    throw new AppError(
      "This attempt is still running.",
      409,
      "ATTEMPT_IN_PROGRESS"
    );
  }

  const result = await AssessmentResult.findOne({
    where: { submissionId: submission.id, studentId: student.id },
  });

  const released = !!result && result.isReleased === true;
  const reveal = released && assessment.showCorrectAnswers === true;
  const revealExplanations = released && assessment.showExplanations === true;

  const usesQuestions = MODES_WITH_QUESTIONS.includes(
    assessment.submissionMode
  );

  const [questions, answers, files, contributions] = await Promise.all([
    usesQuestions ? loadQuestionsWithOptions(assessment.id) : [],
    AssessmentAnswer.findAll({ where: { submissionId: submission.id } }),
    SubmissionFile.findAll({
      where: { submissionId: submission.id },
      order: [["createdAt", "ASC"]],
    }),
    isGroup
      ? SubmissionContribution.findAll({
        where: { submissionId: submission.id },
      })
      : [],
  ]);

  const ordered = orderForSubmission(
    questions,
    submission.id,
    assessment.shuffleQuestions
  );

  return {
    assessment: buildAssessmentView(assessment),
    submission: toSubmissionSummary(submission),
    textResponse: submission.textResponse,
    questions: ordered.map((question) =>
      toQuestionView(question, submission, assessment, reveal, revealExplanations)
    ),
    answers: answers.map((answer) => ({
      questionId: answer.questionId,
      selectedOptionIds: answer.selectedOptionIds,
      answerText: answer.answerText,
      ...(released
        ? {
          marksAwarded: answer.marksAwarded,
          feedback: answer.feedback,
          ...(reveal ? { isCorrect: answer.isCorrect } : {}),
        }
        : {}),
    })),
    files: files.map(toFileView),
    contributions: contributions.map((item) => ({
      studentId: item.studentId,
      description: item.description,
      contributionPercent: item.contributionPercent,
    })),
    resultReleased: released,
    result: released ? toReleasedResult(result) : null,
  };
};

// =====================================================
// BACKGROUND JOB: finish attempts whose time is over
// =====================================================

const EXPIRED_BATCH_SIZE = 200;
const EXPIRED_MAX_BATCHES = 5;

const finalizeExpiredAttempts = async () => {
  const now = new Date();
  const cutoff = new Date(now.getTime() - SUBMIT_GRACE_SECONDS * 1000);

  let finalized = 0;
  let discarded = 0;
  let failed = 0;

  for (let batch = 0; batch < EXPIRED_MAX_BATCHES; batch += 1) {
    const open = await AssessmentSubmission.findAll({
      where: {
        status: "in_progress",
        [Op.or]: [
          { expiresAt: { [Op.lt]: cutoff } },
          { "$assessment.status$": { [Op.in]: ["closed", "archived"] } },
        ],
      },
      include: [{ model: Assessment, as: "assessment", required: true }],
      order: [["startedAt", "ASC"]],
      limit: EXPIRED_BATCH_SIZE,
    });

    if (open.length === 0) break;

    let progressed = 0;

    for (const submission of open) {
      try {
        if (!shouldExpire(submission, submission.assessment, now)) continue;

        const result = await autoFinalize(
          submission,
          submission.assessment,
          now
        );

        if (result.discarded) {
          discarded += 1;
          progressed += 1;
        } else if (result.submission) {
          finalized += 1;
          progressed += 1;
        }
      } catch (error) {
        failed += 1;
        console.error(
          "[ASSESSMENT JOBS] attempt failed:",
          submission.id,
          error.message
        );
      }
    }

    if (progressed === 0 || open.length < EXPIRED_BATCH_SIZE) break;
  }

  return { finalized, discarded, failed };
};

module.exports = {
  MODES_WITH_QUESTIONS,
  MODES_WITH_FILES,
  toSubmissionSummary,
  ownerWhereFromSubmission,
  assertWindowOpen,
  loadOwnerContext,
  requireInProgress,
  getOrCreateAttempt,
  startAttemptService,
  getAttemptService,
  saveAnswersService,
  submitAttemptService,
  getMySubmissionService,
  finalizeExpiredAttempts,
  getDashboardLockService,
};