// =====================================================
// SUBMISSION + GRADING VALIDATORS
// =====================================================
// Marks limits per question (marksAwarded <= question
// marks) need the database, so the grading service
// checks them. Here we check the shape and the ranges.
// =====================================================

const { Validator } = require("./validationHelpers");

const SUBMISSION_STATUSES = ["in_progress", "submitted", "superseded"];
const GRADING_STATUSES = ["pending", "partially_graded", "graded"];

const failIfDuplicate = (v, field, items, key) => {
  if (!Array.isArray(items)) return;

  const seen = new Set();

  for (const item of items) {
    const value = item[key];

    if (value === undefined) continue;

    if (seen.has(value)) {
      v.fail(field, `has the same ${key} more than once.`);
      return;
    }

    seen.add(value);
  }
};

// =====================================================
// STUDENT ANSWERS
// =====================================================
// selectedOptionIds: [] clears the choice.
// answerText: "" clears the text.
// =====================================================

const readAnswer = (sub) => {
  sub.uuid("questionId", { required: true });
  sub.uuidArray("selectedOptionIds", { min: 0, max: 10 });
  sub.string("answerText", { nullable: true, min: 1, max: 20000 });
};

// Save progress (can be called many times)
const saveAnswersSchema = (body) => {
  const v = new Validator(body);

  const answers = v.objectArray("answers", readAnswer, {
    required: true,
    min: 1,
    max: 200,
  });

  v.string("textResponse", { nullable: true, min: 1, max: 50000 });

  failIfDuplicate(v, "answers", answers, "questionId");

  return v.done();
};

// Final submit (answers are optional: they can be sent
// together with the submit so nothing is lost)
const submitAssessmentSchema = (body) => {
  const v = new Validator(body);

  const answers = v.objectArray("answers", readAnswer, {
    min: 0,
    max: 200,
  });

  v.string("textResponse", { nullable: true, min: 1, max: 50000 });

  failIfDuplicate(v, "answers", answers, "questionId");

  return v.done();
};

// Fields sent together with a submission file upload
const submissionFileSchema = (body) => {
  const v = new Validator(body);

  v.uuid("questionId");

  return v.done();
};

// =====================================================
// GROUP PROJECT CONTRIBUTIONS
// =====================================================

const contributionsSchema = (body) => {
  const v = new Validator(body);

  const items = v.objectArray(
    "contributions",
    (sub) => {
      sub.uuid("studentId", { required: true });
      sub.string("description", { required: true, min: 1, max: 2000 });
      sub.number("contributionPercent", { min: 0, max: 100 });
    },
    { required: true, min: 1, max: 20 }
  );

  failIfDuplicate(v, "contributions", items, "studentId");

  if (Array.isArray(items)) {
    const total = items.reduce(
      (sum, item) => sum + (Number(item.contributionPercent) || 0),
      0
    );

    if (total > 100.0001) {
      v.fail("contributions", "percentages cannot add up to more than 100.");
    }
  }

  return v.done();
};

// =====================================================
// TEACHER GRADING
// =====================================================

// Marks for manually graded questions
const gradeAnswersSchema = (body) => {
  const v = new Validator(body);

  const answers = v.objectArray(
    "answers",
    (sub) => {
      sub.uuid("questionId", { required: true });
      sub.number("marksAwarded", { required: true, min: 0, max: 1000 });
      sub.string("feedback", { nullable: true, min: 1, max: 5000 });
    },
    { required: true, min: 1, max: 200 }
  );

  failIfDuplicate(v, "answers", answers, "questionId");

  return v.done();
};

// Final result per student.
// manualMarks is used for file-only work (no questions).
// For a group, send one entry per member (individual grading).
const finalizeSubmissionSchema = (body) => {
  const v = new Validator(body);

  const results = v.objectArray(
    "results",
    (sub) => {
      sub.uuid("studentId", { required: true });
      sub.number("manualMarks", { min: 0, max: 99999.99 });
      sub.string("feedback", { nullable: true, min: 1, max: 5000 });
      sub.string("grade", { nullable: true, min: 1, max: 10 });
    },
    { min: 0, max: 100 }
  );

  failIfDuplicate(v, "results", results, "studentId");

  return v.done();
};

// Release graded results to students.
// Without studentIds all graded results are released.
const releaseResultsSchema = (body) => {
  const v = new Validator(body);

  v.uuidArray("studentIds", { min: 0, max: 1000 });

  return v.done();
};

// =====================================================
// LIST SUBMISSIONS (teacher view)
// =====================================================

const listSubmissionsQuerySchema = (query) => {
  const v = new Validator(query);

  v.int("page", { min: 1, max: 100000 });
  v.int("limit", { min: 1, max: 100 });
  v.enumOf("status", SUBMISSION_STATUSES);
  v.enumOf("gradingStatus", GRADING_STATUSES);
  v.uuid("studentId");
  v.uuid("groupId");

  if (v.out.page === undefined) v.out.page = 1;
  if (v.out.limit === undefined) v.out.limit = 20;

  return v.done();
};

module.exports = {
  SUBMISSION_STATUSES,
  GRADING_STATUSES,
  saveAnswersSchema,
  submitAssessmentSchema,
  submissionFileSchema,
  contributionsSchema,
  gradeAnswersSchema,
  finalizeSubmissionSchema,
  releaseResultsSchema,
  listSubmissionsQuerySchema,
};