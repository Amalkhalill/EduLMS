// =====================================================
// ASSESSMENT SERVICE
// =====================================================
// Create, edit, publish, schedule, close, archive, list
// and read assessments, and change who can see them.
//
// Roles:
//   super_admin → any school (must pick the school on create)
//   admin       → own school only
//   teacher     → only class subjects assigned to them
//   student     → only assessments targeted at them
// =====================================================

const { Op, fn, col } = require("sequelize");

const { sequelize } = require("../config/database");

const {
  Assessment,
  AssessmentTarget,
  AssessmentQuestion,
  AssessmentQuestionOption,
  AssessmentAttachment,
  AssessmentSubmission,
  AssessmentResult,
  ClassSubject,
  Class,
  Subject,
  User,
  ProjectGroup,
  ProjectGroupMember,
  StudentSubject,
} = require("../models");

const AppError = require("../utils/AppError");
const access = require("../utils/assessmentAccess");
const notifier = require("../utils/assessmentNotifier");
const { round2 } = require("../utils/assessmentGrading");
const { removeStoredFile } = require("../middleware/assessmentUpload");

const {
  getEffectiveStatus,
  getWindowState,
  getHardDeadline,
} = require("../utils/assessmentTime");

const { toStudentAssessment } = require("../utils/assessmentSerializer");

const NIL_UUID = "00000000-0000-0000-0000-000000000000";

// =====================================================
// FIELD LISTS
// =====================================================

// Fields a manager may send when creating / editing.
const EDITABLE_FIELDS = [
  "title",
  "description",
  "instructions",
  "submissionMode",
  "publishAt",
  "startAt",
  "dueAt",
  "closeAt",
  "allowLateSubmission",
  "latePenaltyPercent",
  "durationMinutes",
  "maxAttempts",
  "allowResubmission",
  "shuffleQuestions",
  "shuffleOptions",
  "totalMarks",
  "passingMarks",
  "weightage",
  "maxFiles",
  "isGroupSubmission",
  "groupMinSize",
  "groupMaxSize",
  "resultReleaseMode",
  "showCorrectAnswers",
  "showExplanations",
  "dashboardLockEnabled",
];

// After students have started, these cannot change
// (they would make old attempts unfair or inconsistent).
// const LOCKED_AFTER_WORK = [
//   "submissionMode",
//   "durationMinutes",
//   "maxAttempts",
//   "allowResubmission",
//   "shuffleQuestions",
//   "shuffleOptions",
//   "totalMarks",
//   "passingMarks",
//   "maxFiles",
//   "isGroupSubmission",
//   "groupMinSize",
//   "groupMaxSize",
//   "dashboardLockEnabled",
// ];

// =====================================================
// SMALL HELPERS
// =====================================================

const pick = (source, keys) => {
  const result = {};

  for (const key of keys) {
    if (source[key] !== undefined) {
      result[key] = source[key];
    }
  }

  return result;
};

// Compares a new value with the saved one
// (handles decimals saved as text, dates and null).
const isSameValue = (a, b) => {
  if (a === b) return true;

  if (a === null || a === undefined || b === null || b === undefined) {
    return (a ?? null) === (b ?? null);
  }

  if (a instanceof Date || b instanceof Date) {
    return new Date(a).getTime() === new Date(b).getTime();
  }

  const numA = Number(a);
  const numB = Number(b);

  if (
    typeof a !== "boolean" &&
    typeof b !== "boolean" &&
    !Number.isNaN(numA) &&
    !Number.isNaN(numB) &&
    String(a).trim() !== "" &&
    String(b).trim() !== ""
  ) {
    return numA === numB;
  }

  return String(a) === String(b);
};

const escapeLike = (text) => text.replace(/[\\%_]/g, "\\$&");

const buildPagination = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

const emptyList = (page, limit) => ({
  items: [],
  pagination: buildPagination(page, limit, 0),
});

const hasStudentWork = async (assessmentId, transaction = null) => {
  const count = await AssessmentSubmission.count({
    where: { assessmentId },
    transaction,
  });

  return count > 0;
};

const classSubjectSummaryInclude = {
  model: ClassSubject,
  as: "classSubject",
  attributes: ["id", "classId", "subjectId", "status"],
  include: [
    {
      model: Class,
      as: "class",
      attributes: ["id", "name", "code"],
    },
    {
      model: Subject,
      as: "subject",
      attributes: ["id", "name", "code"],
    },
  ],
};

// =====================================================
// MANAGER DETAIL (questions with answer key, targets...)
// =====================================================

const buildManagerDetail = async (assessment, now = new Date()) => {
  const [questions, targets, attachments, submissionCount] =
    await Promise.all([
      AssessmentQuestion.findAll({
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
      }),

      AssessmentTarget.findAll({
        where: { assessmentId: assessment.id },
        include: [
          {
            model: User,
            as: "student",
            attributes: ["id", "firstName", "lastName", "email"],
          },
          {
            model: ProjectGroup,
            as: "group",
            attributes: ["id", "name"],
          },
        ],
        order: [["createdAt", "ASC"]],
      }),

      AssessmentAttachment.findAll({
        where: { assessmentId: assessment.id, questionId: null },
        order: [["createdAt", "ASC"]],
      }),

      AssessmentSubmission.count({
        where: { assessmentId: assessment.id },
      }),
    ]);

  const plain = assessment.toJSON();

  return {
    ...plain,
    effectiveStatus: getEffectiveStatus(assessment, now),
    windowState: getWindowState(assessment, now),
    questions,
    targets,
    attachments,
    submissionCount,
  };
};

// =====================================================
// STUDENT: LOAD ONE ASSESSMENT (404 when not allowed)
// =====================================================

const loadAssessmentForStudent = async (student, assessmentId) => {
  if (student.role !== "student") {
    throw new AppError("Access denied.", 403, "ACCESS_DENIED");
  }

  const assessment = await Assessment.findByPk(assessmentId, {
    include: [classSubjectSummaryInclude],
  });

  if (!assessment) {
    throw new AppError(
      "Assessment not found.",
      404,
      "ASSESSMENT_NOT_FOUND"
    );
  }

  const windowState = getWindowState(assessment);

  // Drafts, scheduled and archived assessments are invisible.
  if (windowState === "not_published") {
    throw new AppError(
      "Assessment not found.",
      404,
      "ASSESSMENT_NOT_FOUND"
    );
  }

  const eligibility = await access.assertStudentCanAccess(
    student,
    assessment
  );

  return { assessment, windowState, eligibility };
};

const toSubmissionSummary = (submission) => ({
  id: submission.id,
  attemptNumber: submission.attemptNumber,
  status: submission.status,
  submittedAt: submission.submittedAt,
  isLate: submission.isLate,
  gradingStatus: submission.gradingStatus,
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

const buildStudentView = (assessment, windowState) => {
  const plain = assessment.toJSON();
  const classSubject = plain.classSubject;

  const view = toStudentAssessment({ ...plain, classSubject: undefined });

  view.status = getEffectiveStatus(assessment);
  view.windowState = windowState;

  if (classSubject) {
    view.classSubject = {
      id: classSubject.id,
      class: classSubject.class,
      subject: classSubject.subject,
    };
  }

  return view;
};

const getStudentAssessmentDetail = async (student, assessmentId) => {
  const { assessment, windowState, eligibility } =
    await loadAssessmentForStudent(student, assessmentId);

  const owner = [{ studentId: student.id }];

  if (eligibility.groupId) {
    owner.push({ groupId: eligibility.groupId });
  }

  const [attachments, submissions, results] = await Promise.all([
    // Question files are shown later, together with the questions.
    AssessmentAttachment.findAll({
      where: { assessmentId: assessment.id, questionId: null },
      attributes: [
        "id",
        "kind",
        "originalName",
        "mimeType",
        "sizeBytes",
        "fileUrl",
      ],
      order: [["createdAt", "ASC"]],
    }),

    AssessmentSubmission.findAll({
      where: { assessmentId: assessment.id, [Op.or]: owner },
      order: [["attemptNumber", "DESC"]],
    }),

    AssessmentResult.findAll({
      where: {
        assessmentId: assessment.id,
        studentId: student.id,
        isReleased: true,
      },
      order: [["createdAt", "DESC"]],
    }),
  ]);

  const view = buildStudentView(assessment, windowState);

  return {
    ...view,
    attachments,
    groupId: eligibility.groupId,
    attemptsUsed: submissions.length,
    submissions: submissions.map(toSubmissionSummary),
    results: results.map(toReleasedResult),
  };
};

// =====================================================
// GET ONE ASSESSMENT (any role)
// =====================================================

const getAssessmentByIdService = async (currentUser, assessmentId) => {
  if (currentUser.role === "student") {
    return getStudentAssessmentDetail(currentUser, assessmentId);
  }

  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  return buildManagerDetail(assessment);
};

// =====================================================
// LIST ASSESSMENTS
// =====================================================

const getManagerAssessments = async (currentUser, query) => {
  const { page, limit } = query;
  const where = {};

  if (currentUser.role === "super_admin") {
    if (query.schoolId) {
      where.schoolId = query.schoolId;
    }
  } else {
    if (!currentUser.schoolId) {
      throw new AppError(
        "You are not assigned to a school.",
        400,
        "SCHOOL_NOT_ASSIGNED"
      );
    }

    where.schoolId = currentUser.schoolId;
  }

  if (currentUser.role === "teacher") {
    const mine = await ClassSubject.findAll({
      where: { teacherId: currentUser.id, status: "active" },
      attributes: ["id"],
    });

    const ids = mine.map((item) => item.id);

    if (ids.length === 0) {
      return emptyList(page, limit);
    }

    if (query.classSubjectId) {
      if (!ids.includes(query.classSubjectId)) {
        return emptyList(page, limit);
      }

      where.classSubjectId = query.classSubjectId;
    } else {
      where.classSubjectId = { [Op.in]: ids };
    }
  } else if (query.classSubjectId) {
    where.classSubjectId = query.classSubjectId;
  }

  // ---------- filter by class ----------
  if (query.classId) {
    const rows = await ClassSubject.findAll({
      where: { classId: query.classId },
      attributes: ["id"],
    });

    const classIds = rows.map((row) => String(row.id));
    const current = where.classSubjectId;

    if (current === undefined) {
      where.classSubjectId = { [Op.in]: classIds.length ? classIds : [NIL_UUID] };
    } else if (typeof current === "string") {
      if (!classIds.includes(String(current))) return emptyList(page, limit);
    } else {
      // a teacher: keep only their own subjects that are inside this class
      const allowed = current[Op.in].filter((id) => classIds.includes(String(id)));

      if (allowed.length === 0) return emptyList(page, limit);

      where.classSubjectId = { [Op.in]: allowed };
    }
  }



  if (query.status) where.status = query.status;
  if (query.type) where.type = query.type;

  if (query.search) {
    where.title = { [Op.iLike]: `%${escapeLike(query.search)}%` };
  }

  const { rows, count } = await Assessment.findAndCountAll({
    where,
    include: [
      {
        model: ClassSubject,
        as: "classSubject",
        attributes: ["id", "classId", "subjectId", "teacherId"],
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
      {
        model: User,
        as: "creator",
        attributes: ["id", "firstName", "lastName"],
      },
    ],
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  const ids = rows.map((row) => row.id);

  let questionCounts = new Map();
  let submittedCounts = new Map();

  if (ids.length > 0) {
    const [questionRows, submittedRows] = await Promise.all([
      AssessmentQuestion.findAll({
        attributes: ["assessmentId", [fn("COUNT", col("id")), "total"]],
        where: { assessmentId: { [Op.in]: ids } },
        group: ["assessmentId"],
        raw: true,
      }),

      AssessmentSubmission.findAll({
        attributes: ["assessmentId", [fn("COUNT", col("id")), "total"]],
        where: { assessmentId: { [Op.in]: ids }, status: "submitted" },
        group: ["assessmentId"],
        raw: true,
      }),
    ]);

    questionCounts = new Map(
      questionRows.map((r) => [r.assessmentId, Number(r.total)])
    );

    submittedCounts = new Map(
      submittedRows.map((r) => [r.assessmentId, Number(r.total)])
    );
  }

  const now = new Date();

  const items = rows.map((row) => ({
    ...row.toJSON(),
    effectiveStatus: getEffectiveStatus(row, now),
    windowState: getWindowState(row, now),
    questionCount: questionCounts.get(row.id) || 0,
    submittedCount: submittedCounts.get(row.id) || 0,
  }));

  return { items, pagination: buildPagination(page, limit, count) };
};

const getStudentAssessments = async (student, query) => {
  const { page, limit } = query;

  if (!student.schoolId || !student.classId) {
    return emptyList(page, limit);
  }

  // Subjects this student is enrolled in
  const enrollments = await StudentSubject.findAll({
    where: { studentId: student.id, status: "active" },
    attributes: ["classSubjectId"],
    include: [
      {
        model: ClassSubject,
        as: "classSubject",
        required: true,
        attributes: ["id"],
        where: { classId: student.classId, status: "active" },
      },
    ],
  });

  const classSubjectIds = enrollments.map((row) => row.classSubjectId);

  if (classSubjectIds.length === 0) {
    return emptyList(page, limit);
  }

  // Groups this student belongs to
  const memberships = await ProjectGroupMember.findAll({
    where: { studentId: student.id, status: "active" },
    attributes: ["groupId"],
    include: [
      {
        model: ProjectGroup,
        as: "group",
        required: true,
        attributes: ["id"],
        where: { status: "active" },
      },
    ],
  });

  const groupIds = memberships.map((row) => row.groupId);

  // Assessments that name this student or one of the groups
  const targetOr = [{ studentId: student.id }];

  if (groupIds.length > 0) {
    targetOr.push({ groupId: { [Op.in]: groupIds } });
  }

  const targets = await AssessmentTarget.findAll({
    where: { [Op.or]: targetOr },
    attributes: ["assessmentId"],
  });

  const targetedIds = [...new Set(targets.map((t) => t.assessmentId))];

  const now = new Date();

  const and = [
    {
      // Published or closed. A scheduled one whose time has come
      // also counts (the background job may be a little late).
      [Op.or]: [
        { status: { [Op.in]: ["published", "closed"] } },
        { status: "scheduled", publishAt: { [Op.lte]: now } },
      ],
    },
    {
      [Op.or]: [
        { audienceType: "class_subject" },
        { id: { [Op.in]: targetedIds.length ? targetedIds : [NIL_UUID] } },
      ],
    },
  ];

  const where = {
    schoolId: student.schoolId,
    classSubjectId: { [Op.in]: classSubjectIds },
    [Op.and]: and,
  };

  if (query.type) where.type = query.type;

  if (query.classSubjectId) {
    if (!classSubjectIds.includes(query.classSubjectId)) {
      return emptyList(page, limit);
    }

    where.classSubjectId = query.classSubjectId;
  }

  if (query.search) {
    where.title = { [Op.iLike]: `%${escapeLike(query.search)}%` };
  }

  const { rows, count } = await Assessment.findAndCountAll({
    where,
    include: [classSubjectSummaryInclude],
    order: [
      ["dueAt", "ASC NULLS LAST"],
      ["createdAt", "DESC"],
    ],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  const ids = rows.map((row) => row.id);

  const latestSubmission = new Map();
  const releasedResult = new Map();

  if (ids.length > 0) {
    const owner = [{ studentId: student.id }];

    if (groupIds.length > 0) {
      owner.push({ groupId: { [Op.in]: groupIds } });
    }

    const [submissions, results] = await Promise.all([
      AssessmentSubmission.findAll({
        where: { assessmentId: { [Op.in]: ids }, [Op.or]: owner },
        order: [["attemptNumber", "DESC"]],
      }),

      AssessmentResult.findAll({
        where: {
          assessmentId: { [Op.in]: ids },
          studentId: student.id,
          isReleased: true,
        },
        order: [["createdAt", "DESC"]],
      }),
    ]);

    // Rows are newest first, so the first one found is the latest.
    for (const submission of submissions) {
      if (!latestSubmission.has(submission.assessmentId)) {
        latestSubmission.set(submission.assessmentId, submission);
      }
    }

    for (const result of results) {
      if (!releasedResult.has(result.assessmentId)) {
        releasedResult.set(result.assessmentId, result);
      }
    }
  }

  const items = rows.map((row) => {
    const submission = latestSubmission.get(row.id);
    const result = releasedResult.get(row.id);

    return {
      ...buildStudentView(row, getWindowState(row, now)),
      mySubmission: submission ? toSubmissionSummary(submission) : null,
      result: result ? toReleasedResult(result) : null,
    };
  });

  return { items, pagination: buildPagination(page, limit, count) };
};

const getAssessmentsService = async (currentUser, query = {}) => {
  const normalized = {
    ...query,
    page: query.page || 1,
    limit: query.limit || 20,
  };

  if (currentUser.role === "student") {
    return getStudentAssessments(currentUser, normalized);
  }

  if (!access.MANAGER_ROLES.includes(currentUser.role)) {
    throw new AppError("Access denied.", 403, "ACCESS_DENIED");
  }

  return getManagerAssessments(currentUser, normalized);
};

// =====================================================
// CREATE (always a draft)
// =====================================================

const createAssessmentService = async (currentUser, data) => {
  const { classSubject, schoolId } =
    await access.loadClassSubjectForManager(
      currentUser,
      data.classSubjectId,
      { schoolId: data.schoolId }
    );

  const audienceType = data.audienceType || "class_subject";

  let studentIds = [];
  let groupIds = [];

  if (audienceType === "students") {
    studentIds = await access.assertStudentsEnrolled(
      data.studentIds || [],
      classSubject,
      schoolId
    );
  }

  if (audienceType === "groups") {
    groupIds = await access.assertGroupsValid(
      data.groupIds || [],
      classSubject.id,
      schoolId
    );
  }

  const values = {
    ...pick(data, EDITABLE_FIELDS),
    type: data.type,
    schoolId,
    classSubjectId: classSubject.id,
    createdBy: currentUser.id,
    status: "draft",
    audienceType,
  };
  if (values.type === "project") {
    values.durationMinutes = null;
    values.dashboardLockEnabled = false;
  }
  // Quiz/exam ke total marks hamesha questions se calculate hote hain
  if (values.submissionMode === "questions") {
    values.totalMarks = 0;
  }

  const created = await sequelize.transaction(async (transaction) => {
    const assessment = await Assessment.create(values, { transaction });

    const targets = [
      ...studentIds.map((studentId) => ({
        assessmentId: assessment.id,
        targetType: "student",
        studentId,
      })),
      ...groupIds.map((groupId) => ({
        assessmentId: assessment.id,
        targetType: "group",
        groupId,
      })),
    ];

    if (targets.length > 0) {
      await AssessmentTarget.bulkCreate(targets, { transaction });
    }

    return assessment;
  });

  return getAssessmentByIdService(currentUser, created.id);
};

// =====================================================
// UPDATE
// =====================================================

const updateAssessmentService = async (currentUser, assessmentId, data) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  if (["closed", "archived"].includes(assessment.status)) {
    throw new AppError(
      "A closed or archived assessment cannot be edited.",
      409,
      "ASSESSMENT_NOT_EDITABLE"
    );
  }

  const changes = pick(data, EDITABLE_FIELDS);

  // ---------- move to another class / subject (draft only) ----------
  let move = null;

  if (
    data.classSubjectId &&
    String(data.classSubjectId) !== String(assessment.classSubjectId)
  ) {
    if (assessment.status !== "draft") {
      throw new AppError(
        "Class and subject can only be changed while the assessment is a draft.",
        409,
        "CLASS_SUBJECT_LOCKED"
      );
    }

    // Same rules as create: school, teacher assignment and active status are checked.
    const target = await access.loadClassSubjectForManager(
      currentUser,
      data.classSubjectId,
      { schoolId: data.schoolId }
    );

    // Selected students / groups belong to the OLD class subject, so the audience is reset.
    move = {
      classSubjectId: target.classSubject.id,
      schoolId: target.schoolId,
      audienceType: "class_subject",
      isGroupSubmission: false,
    };
  }

  if (Object.keys(changes).length === 0 && !move) {
    throw new AppError("There is nothing to update.", 400, "NOTHING_TO_UPDATE");
  }
  if (Object.keys(changes).length === 0) {
    throw new AppError(
      "There is nothing to update.",
      400,
      "NOTHING_TO_UPDATE"
    );
  }
  // ---------- timer / dashboard lock rules by type ----------
  const nextDuration =
    changes.durationMinutes !== undefined
      ? changes.durationMinutes
      : assessment.durationMinutes;

  if (assessment.type === "project") {
    if (changes.durationMinutes) {
      throw new AppError("A project cannot have a timer.", 400, "TIMER_NOT_ALLOWED");
    }
    if (changes.dashboardLockEnabled === true) {
      throw new AppError("A project cannot use Dashboard Lock.", 400, "LOCK_NOT_ALLOWED");
    }
  }

  if (assessment.type === "exam" && !nextDuration) {
    throw new AppError("An exam needs a time limit.", 400, "DURATION_REQUIRED");
  }

  if (changes.publishAt !== undefined && assessment.status !== "draft") {
    throw new AppError(
      "The publish time can only be changed on a draft. Use the publish action to schedule it.",
      400,
      "PUBLISH_AT_NOT_EDITABLE"
    );
  }

  // ---------- lock after students started ----------
  // if (await hasStudentWork(assessment.id)) {
  //   const locked = Object.keys(changes).filter(
  //     (key) =>
  //       LOCKED_AFTER_WORK.includes(key) &&
  //       !isSameValue(changes[key], assessment[key])
  //   );

  //   if (locked.length > 0) {
  //     throw new AppError(
  //       `These fields cannot be changed after students have started: ${locked.join(", ")}.`,
  //       409,
  //       "ASSESSMENT_HAS_SUBMISSIONS"
  //     );
  //   }
  // }
  // ---------- frozen after students started ----------
  if (await hasStudentWork(assessment.id)) {
    throw new AppError(
      "Students have already started this assessment, so it can no longer be edited.",
      409,
      "ASSESSMENT_HAS_SUBMISSIONS"
    );
  }

  // ---------- marks rules by submission mode ----------
  const newMode = changes.submissionMode ?? assessment.submissionMode;

  const questionSum =
    round2(
      Number(
        (await AssessmentQuestion.sum("marks", {
          where: { assessmentId: assessment.id },
        })) || 0
      )
    );

  const questionCount = await AssessmentQuestion.count({
    where: { assessmentId: assessment.id },
  });

  if (newMode === "file" && questionCount > 0) {
    throw new AppError(
      "Delete the questions first to use file submission only.",
      409,
      "QUESTIONS_EXIST"
    );
  }

  if (newMode === "questions") {
    if (
      changes.totalMarks !== undefined &&
      Number(changes.totalMarks) !== questionSum
    ) {
      throw new AppError(
        "Total marks are calculated from the questions. Add or edit questions to change them.",
        400,
        "TOTAL_MARKS_CALCULATED"
      );
    }

    changes.totalMarks = questionSum;
  }

  const newTotal =
    changes.totalMarks !== undefined
      ? Number(changes.totalMarks)
      : Number(assessment.totalMarks);

  if (newMode === "questions_and_file" && newTotal < questionSum) {
    throw new AppError(
      `Total marks (${newTotal}) cannot be less than the total marks of the questions (${questionSum}).`,
      400,
      "TOTAL_MARKS_TOO_LOW"
    );
  }

  // const merged = { ...assessment.get({ plain: true }), ...changes };
  const merged = { ...assessment.get({ plain: true }), ...changes, ...(move || {}) }

  const totalStillBuilding =
    assessment.status === "draft" && newMode === "questions";

  if (
    !totalStillBuilding &&
    merged.passingMarks !== null &&
    merged.passingMarks !== undefined &&
    Number(merged.passingMarks) > newTotal
  ) {
    throw new AppError(
      "Passing marks cannot be greater than total marks.",
      400,
      "PASSING_MARKS_TOO_HIGH"
    );
  }

  // ---------- rules that need the saved values ----------
  if (merged.allowLateSubmission && !merged.closeAt) {
    throw new AppError(
      "A close date is required when late submission is allowed.",
      400,
      "CLOSE_AT_REQUIRED"
    );
  }

  if (merged.allowResubmission && Number(merged.maxAttempts ?? 1) < 2) {
    throw new AppError(
      "Max attempts must be at least 2 when resubmission is allowed.",
      400,
      "MAX_ATTEMPTS_TOO_LOW"
    );
  }

  if (merged.isGroupSubmission && merged.audienceType !== "groups") {
    throw new AppError(
      "A group submission needs the audience to be groups. Change the audience first.",
      400,
      "GROUP_AUDIENCE_REQUIRED"
    );
  }

  if (assessment.status === "published") {
    const hardDeadline = getHardDeadline(merged);

    if (hardDeadline && hardDeadline.getTime() <= Date.now()) {
      throw new AppError(
        "The deadline of a published assessment cannot be moved to the past. Close the assessment instead.",
        400,
        "DEADLINE_IN_PAST"
      );
    }
  }
  if (changes.weightage !== undefined && assessment.status !== "draft") {
    await assertWeightageFits(assessment, changes.weightage);
  }
  // await assessment.update(changes);
  //this change
  if (move) {
    await sequelize.transaction(async (transaction) => {
      await AssessmentTarget.destroy({
        where: { assessmentId: assessment.id },
        transaction,
      });

      await assessment.update({ ...changes, ...move }, { transaction });
    });
  } else {
    await assessment.update(changes);
  }

  return getAssessmentByIdService(currentUser, assessment.id);
};



const assertWeightageFits = async (assessment, newWeight) => {
  const weight = Number(newWeight || 0);

  if (!weight) return;

  const used = Number(
    (await Assessment.sum("weightage", {
      where: {
        classSubjectId: assessment.classSubjectId,
        id: { [Op.ne]: assessment.id },
        status: { [Op.in]: ["scheduled", "published", "closed"] },
      },
    })) || 0
  );

  if (used + weight > 100.0001) {
    throw new AppError(
      `Weightage would total ${round2(used + weight)}% for this subject (already used: ${round2(used)}%). It cannot exceed 100%.`,
      400,
      "WEIGHTAGE_EXCEEDED"
    );
  }
};
// =====================================================
// PUBLISH / SCHEDULE
// =====================================================

const assertGroupSizes = async (assessment, groupIds) => {
  if (groupIds.length === 0) return;

  const rows = await ProjectGroupMember.findAll({
    where: { groupId: { [Op.in]: groupIds }, status: "active" },
    attributes: ["groupId", [fn("COUNT", col("id")), "total"]],
    group: ["groupId"],
    raw: true,
  });

  const sizes = new Map(rows.map((r) => [r.groupId, Number(r.total)]));

  const groups = await ProjectGroup.findAll({
    where: { id: { [Op.in]: groupIds } },
    attributes: ["id", "name"],
  });

  for (const group of groups) {
    const size = sizes.get(group.id) || 0;

    if (size < 1) {
      throw new AppError(
        `Group "${group.name}" has no active members.`,
        400,
        "GROUP_EMPTY"
      );
    }

    if (assessment.groupMinSize && size < assessment.groupMinSize) {
      throw new AppError(
        `Group "${group.name}" has ${size} member(s). At least ${assessment.groupMinSize} are required.`,
        400,
        "GROUP_TOO_SMALL"
      );
    }

    if (assessment.groupMaxSize && size > assessment.groupMaxSize) {
      throw new AppError(
        `Group "${group.name}" has ${size} members. At most ${assessment.groupMaxSize} are allowed.`,
        400,
        "GROUP_TOO_LARGE"
      );
    }
  }
};

const assertReadyToPublish = async (currentUser, assessment, publishAt) => {
  // School, class, subject and class subject must be active
  await access.loadClassSubjectForManager(
    currentUser,
    assessment.classSubjectId,
    { schoolId: assessment.schoolId }
  );

  const mode = assessment.submissionMode;
  const total = Number(assessment.totalMarks);

  const questionCount = await AssessmentQuestion.count({
    where: { assessmentId: assessment.id },
  });

  const questionSum = round2(
    Number(
      (await AssessmentQuestion.sum("marks", {
        where: { assessmentId: assessment.id },
      })) || 0
    )
  );

  if (mode !== "file" && questionCount === 0) {
    throw new AppError(
      "Add at least one question before publishing.",
      400,
      "NO_QUESTIONS"
    );
  }

  if (total <= 0) {
    throw new AppError(
      "Total marks must be greater than 0 before publishing.",
      400,
      "TOTAL_MARKS_REQUIRED"
    );
  }
  if (assessment.type === "exam" && !assessment.durationMinutes) {
    throw new AppError(
      "An exam needs a time limit before it can be published.",
      400,
      "DURATION_REQUIRED"
    );
  }

  if (mode === "questions" && total !== questionSum) {
    throw new AppError(
      "Total marks do not match the questions. Please edit a question and try again.",
      409,
      "TOTAL_MARKS_MISMATCH"
    );
  }

  if (mode === "questions_and_file" && questionSum > total) {
    throw new AppError(
      `The questions add up to ${questionSum} marks, which is more than the total marks (${total}).`,
      400,
      "TOTAL_MARKS_TOO_LOW"
    );
  }

  if (
    assessment.passingMarks !== null &&
    Number(assessment.passingMarks) > total
  ) {
    throw new AppError(
      "Passing marks cannot be greater than total marks.",
      400,
      "PASSING_MARKS_TOO_HIGH"
    );
  }

  if (!assessment.dueAt) {
    throw new AppError(
      "A due date is required before publishing.",
      400,
      "DUE_AT_REQUIRED"
    );
  }

  if (assessment.allowLateSubmission && !assessment.closeAt) {
    throw new AppError(
      "A close date is required when late submission is allowed.",
      400,
      "CLOSE_AT_REQUIRED"
    );
  }

  const startTime = publishAt ? new Date(publishAt) : new Date();

  const hardDeadline = getHardDeadline(assessment);

  if (hardDeadline && hardDeadline <= startTime) {
    throw new AppError(
      "The deadline is already in the past. Edit the dates first.",
      400,
      "DEADLINE_IN_PAST"
    );
  }

  if (publishAt && assessment.startAt && new Date(assessment.startAt) < startTime) {
    throw new AppError(
      "The start time cannot be earlier than the publish time.",
      400,
      "START_BEFORE_PUBLISH"
    );
  }

  // ---------- audience ----------
  if (assessment.audienceType !== "class_subject") {
    const targetType =
      assessment.audienceType === "students" ? "student" : "group";

    const targets = await AssessmentTarget.findAll({
      where: { assessmentId: assessment.id, targetType },
      attributes: ["groupId"],
    });

    if (targets.length === 0) {
      throw new AppError(
        "Select at least one student or group before publishing.",
        400,
        "NO_TARGETS"
      );
    }

    if (assessment.audienceType === "groups") {
      await assertGroupSizes(
        assessment,
        targets.map((target) => target.groupId)
      );
    }
  } else {
    const eligible = await access.getEligibleStudentIds(assessment);

    if (eligible.length === 0) {
      throw new AppError(
        "No active student is enrolled in this subject yet.",
        400,
        "NO_STUDENTS"
      );
    }
  }
  await assertWeightageFits(assessment, assessment.weightage);
};

const publishAssessmentService = async (
  currentUser,
  assessmentId,
  { publishAt = null } = {}
) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  if (!["draft", "scheduled"].includes(assessment.status)) {
    throw new AppError(
      "Only a draft or scheduled assessment can be published.",
      409,
      "INVALID_STATUS"
    );
  }

  await assertReadyToPublish(currentUser, assessment, publishAt);

  // ---------- schedule for later ----------
  if (publishAt) {
    await assessment.update({ status: "scheduled", publishAt });

    return getAssessmentByIdService(currentUser, assessment.id);
  }

  // ---------- publish now ----------
  await assessment.update({
    status: "published",
    publishedAt: new Date(),
    publishAt: null,
  });

  const studentIds = await access.getEligibleStudentIds(assessment);

  await notifier.notifyAssessmentPublished(assessment, studentIds);

  return getAssessmentByIdService(currentUser, assessment.id);
};

// scheduled → draft
const unscheduleAssessmentService = async (currentUser, assessmentId) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  if (assessment.status !== "scheduled") {
    throw new AppError(
      "Only a scheduled assessment can be moved back to draft.",
      409,
      "INVALID_STATUS"
    );
  }

  await assessment.update({ status: "draft" });

  return getAssessmentByIdService(currentUser, assessment.id);
};

// =====================================================
// CLOSE / ARCHIVE / RESTORE / DELETE DRAFT
// =====================================================

const closeAssessmentService = async (currentUser, assessmentId) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  if (assessment.status !== "published") {
    throw new AppError(
      "Only a published assessment can be closed.",
      409,
      "INVALID_STATUS"
    );
  }

  await assessment.update({ status: "closed", closedAt: new Date() });

  const studentIds = await access.getEligibleStudentIds(assessment);

  await notifier.notifyAssessmentClosed(assessment, studentIds);

  return getAssessmentByIdService(currentUser, assessment.id);
};

const archiveAssessmentService = async (currentUser, assessmentId) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  if (!["draft", "closed"].includes(assessment.status)) {
    throw new AppError(
      "Only a draft or closed assessment can be archived. Close it first.",
      409,
      "INVALID_STATUS"
    );
  }

  await assessment.update({ status: "archived", archivedAt: new Date() });

  return getAssessmentByIdService(currentUser, assessment.id);
};

const restoreAssessmentService = async (currentUser, assessmentId) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  if (assessment.status !== "archived") {
    throw new AppError(
      "Only an archived assessment can be restored.",
      409,
      "INVALID_STATUS"
    );
  }

  await assessment.update({
    status: assessment.publishedAt ? "closed" : "draft",
    archivedAt: null,
  });

  return getAssessmentByIdService(currentUser, assessment.id);
};

// Only a draft that never had student work can be deleted.
// Everything else must be archived (history is protected).
const deleteDraftAssessmentService = async (currentUser, assessmentId) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  if (assessment.status !== "draft" || assessment.publishedAt) {
    throw new AppError(
      "Only a draft that was never published can be deleted. Archive it instead.",
      409,
      "INVALID_STATUS"
    );
  }

  if (await hasStudentWork(assessment.id)) {
    throw new AppError(
      "This assessment has student work and cannot be deleted.",
      409,
      "ASSESSMENT_HAS_SUBMISSIONS"
    );
  }


  const attachments = await AssessmentAttachment.findAll({
    where: { assessmentId: assessment.id },
    attributes: ["storedName"],
  });

  await assessment.destroy();

  await Promise.all(
    attachments.map((attachment) => removeStoredFile(attachment.storedName))
  );

  return { message: "Draft assessment deleted successfully." };
};

// =====================================================
// CHANGE AUDIENCE (replace the target list)
// =====================================================

const updateTargetsService = async (currentUser, assessmentId, data) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  if (["closed", "archived"].includes(assessment.status)) {
    throw new AppError(
      "The audience of a closed or archived assessment cannot be changed.",
      409,
      "ASSESSMENT_NOT_EDITABLE"
    );
  }

  const classSubject = assessment.classSubject;
  const newAudience = data.audienceType;

  if (newAudience === "groups" && assessment.type !== "project") {
    throw new AppError(
      "Groups can only be used with project assessments.",
      400,
      "GROUPS_NOT_ALLOWED"
    );
  }

  let studentIds = [];
  let groupIds = [];

  if (newAudience === "students") {
    studentIds = await access.assertStudentsEnrolled(
      data.studentIds || [],
      classSubject,
      assessment.schoolId
    );
  }

  if (newAudience === "groups") {
    groupIds = await access.assertGroupsValid(
      data.groupIds || [],
      classSubject.id,
      assessment.schoolId
    );
  }

  // ---------- protect existing student work ----------
  const work = await AssessmentSubmission.findAll({
    where: { assessmentId: assessment.id },
    attributes: ["studentId", "groupId"],
  });

  // if (work.length > 0) {
  //   if (newAudience !== assessment.audienceType) {
  //     throw new AppError(
  //       "The audience type cannot be changed after students have started.",
  //       409,
  //       "ASSESSMENT_HAS_SUBMISSIONS"
  //     );
  //   }

  //   const keep = new Set([...studentIds, ...groupIds]);

  //   const removed = work.filter((row) => {
  //     const key = newAudience === "groups" ? row.groupId : row.studentId;

  //     return key && !keep.has(String(key)) && newAudience !== "class_subject";
  //   });

  //   if (removed.length > 0) {
  //     throw new AppError(
  //       "You cannot remove a student or group that has already started this assessment.",
  //       409,
  //       "TARGET_HAS_SUBMISSIONS"
  //     );
  //   }
  // }
  if (work.length > 0) {
    throw new AppError(
      "Students have already started this assessment, so its audience can no longer be changed.",
      409,
      "ASSESSMENT_HAS_SUBMISSIONS"
    );
  }

  const wasLive = assessment.status === "published";

  // A draft is checked when it is published. For a scheduled or
  // published assessment the group sizes are checked now, before
  // anything is changed.
  if (newAudience === "groups" && assessment.status !== "draft") {
    await assertGroupSizes(assessment, groupIds);
  }

  const before = wasLive
    ? new Set(await access.getEligibleStudentIds(assessment))
    : null;

  await sequelize.transaction(async (transaction) => {
    await AssessmentTarget.destroy({
      where: { assessmentId: assessment.id },
      transaction,
    });

    const targets = [
      ...studentIds.map((studentId) => ({
        assessmentId: assessment.id,
        targetType: "student",
        studentId,
      })),
      ...groupIds.map((groupId) => ({
        assessmentId: assessment.id,
        targetType: "group",
        groupId,
      })),
    ];

    if (targets.length > 0) {
      await AssessmentTarget.bulkCreate(targets, { transaction });
    }

    await assessment.update(
      {
        audienceType: newAudience,
        isGroupSubmission: newAudience === "groups",
      },
      { transaction }
    );
  });

  // Tell students who can see it now but could not before
  if (wasLive) {
    const after = await access.getEligibleStudentIds(assessment);
    const added = after.filter((id) => !before.has(id));

    await notifier.notifyAssessmentPublished(assessment, added);
  }

  return getAssessmentByIdService(currentUser, assessment.id);
};

// =====================================================
// BACKGROUND JOBS (called by a timer in app.js)
// =====================================================

// scheduled → published when publishAt arrives
const processScheduledAssessments = async () => {
  const now = new Date();

  const due = await Assessment.findAll({
    where: { status: "scheduled", publishAt: { [Op.lte]: now } },
    limit: 100,
  });

  let published = 0;


  for (const assessment of due) {
    const hardDeadline = getHardDeadline(assessment);
    const expired = hardDeadline && hardDeadline <= now;

    // The status condition protects against two servers
    // processing the same row.
    const [changed] = await Assessment.update(
      expired
        ? { status: "closed", closedAt: now }
        : { status: "published", publishedAt: now },
      { where: { id: assessment.id, status: "scheduled" } }
    );

    if (changed === 1 && !expired) {
      published += 1;

      const studentIds = await access.getEligibleStudentIds(assessment);

      await notifier.notifyAssessmentPublished(assessment, studentIds);
    }
  }

  return { published };
};

// published → closed when the hard deadline has passed
const closeExpiredAssessments = async () => {
  const now = new Date();

  const [closed] = await Assessment.update(
    { status: "closed", closedAt: now },
    {
      where: {
        status: "published",
        [Op.or]: [
          { allowLateSubmission: false, dueAt: { [Op.lt]: now } },
          {
            allowLateSubmission: false,
            dueAt: null,
            closeAt: { [Op.lt]: now },
          },
          { allowLateSubmission: true, closeAt: { [Op.lt]: now } },
        ],
      },
    }
  );

  return { closed };
};

module.exports = {
  EDITABLE_FIELDS,
  pick,
  isSameValue,
  escapeLike,
  hasStudentWork,
  loadAssessmentForStudent,
  getAssessmentsService,
  getAssessmentByIdService,
  createAssessmentService,
  updateAssessmentService,
  publishAssessmentService,
  unscheduleAssessmentService,
  closeAssessmentService,
  archiveAssessmentService,
  restoreAssessmentService,
  deleteDraftAssessmentService,
  updateTargetsService,
  processScheduledAssessments,
  closeExpiredAssessments,
};