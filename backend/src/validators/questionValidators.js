// =====================================================
// QUESTION + ATTACHMENT VALIDATORS
// =====================================================

const { Validator } = require("./validationHelpers");

const QUESTION_TYPES = [
  "mcq_single",
  "mcq_multiple",
  "true_false",
  "short_answer",
  "long_answer",
  "file_upload",
];

const CHOICE_TYPES = ["mcq_single", "mcq_multiple"];

// Types where a wrong answer can lose marks
const NEGATIVE_MARK_TYPES = ["mcq_single", "mcq_multiple", "true_false"];

const ATTACHMENT_KINDS = ["resource", "instruction", "question"];

// =====================================================
// OPTIONS RULES (also used by the question service
// when a question is updated)
// =====================================================
// Returns a message that continues the sentence
// "options ...", or null when everything is fine.
// =====================================================

const checkOptionsForType = (type, options) => {
  const list = Array.isArray(options) ? options : [];

  if (CHOICE_TYPES.includes(type)) {
    if (list.length < 2 || list.length > 10) {
      return "must contain between 2 and 10 choices.";
    }

    const correct = list.filter((option) => option.isCorrect === true).length;

    if (type === "mcq_single" && correct !== 1) {
      return "must have exactly one correct option for a single-choice question.";
    }

    if (type === "mcq_multiple" && correct < 1) {
      return "must have at least one correct option.";
    }

    const texts = list.map((option) =>
      String(option.optionText || "").trim().toLowerCase()
    );

    if (new Set(texts).size !== texts.length) {
      return "must have different texts.";
    }

    return null;
  }

  if (list.length > 0) {
    return "are not allowed for this question type.";
  }

  return null;
};

const readOption = (sub) => {
  sub.string("optionText", { required: true, min: 1, max: 2000 });
  sub.boolean("isCorrect");

  if (sub.out.isCorrect === undefined) {
    sub.out.isCorrect = false;
  }
};

// =====================================================
// CREATE QUESTION
// =====================================================
// true_false: send correctAnswer (true / false).
// The service creates the True / False options.
// =====================================================

const createQuestionSchema = (body) => {
  const v = new Validator(body);

  const type = v.enumOf("type", QUESTION_TYPES, { required: true });

  v.string("questionText", { required: true, min: 1, max: 10000 });
  v.string("explanation", { nullable: true, min: 1, max: 5000 });

  const marks = v.number("marks", { required: true, min: 0.01, max: 1000 });
  const negative = v.number("negativeMarks", { min: 0, max: 1000 });

  v.boolean("isRequired");
  v.boolean("caseSensitive");
  v.int("orderIndex", { min: 0, max: 10000 });

  v.stringArray("acceptedAnswers", { min: 0, max: 20, itemMax: 500 });
  v.objectArray("options", readOption, { min: 0, max: 10 });
  v.boolean("correctAnswer", { required: type === "true_false" });

  const o = v.out;

  if (type) {
    if (!NEGATIVE_MARK_TYPES.includes(type) && negative > 0) {
      v.fail("negativeMarks", "is only allowed for choice questions.");
    }

    if (type !== "short_answer") {
      if (o.acceptedAnswers !== undefined) {
        v.fail("acceptedAnswers", "is only allowed for short answer questions.");
      }
      if (o.caseSensitive === true) {
        v.fail("caseSensitive", "is only used by short answer questions.");
      }
    }

    if (type !== "true_false" && o.correctAnswer !== undefined) {
      v.fail("correctAnswer", "is only allowed for true/false questions.");
    }

    const optionsError = checkOptionsForType(type, o.options);

    if (optionsError) {
      v.fail("options", optionsError);
    }
  }

  if (negative !== undefined && marks !== undefined && negative > marks) {
    v.fail("negativeMarks", "cannot be greater than marks.");
  }

  return v.done();
};

// =====================================================
// UPDATE QUESTION (partial, type cannot change)
// =====================================================
// If options are sent they replace the old options.
// The service checks them against the saved type with
// checkOptionsForType().
// =====================================================

const updateQuestionSchema = (body) => {
  const v = new Validator(body);

  v.string("questionText", { min: 1, max: 10000 });
  v.string("explanation", { nullable: true, min: 1, max: 5000 });

  const marks = v.number("marks", { min: 0.01, max: 1000 });
  const negative = v.number("negativeMarks", { min: 0, max: 1000 });

  v.boolean("isRequired");
  v.boolean("caseSensitive");
  v.int("orderIndex", { min: 0, max: 10000 });

  v.stringArray("acceptedAnswers", { min: 0, max: 20, itemMax: 500 });
  v.objectArray("options", readOption, { min: 0, max: 10 });
  v.boolean("correctAnswer");

  if (negative !== undefined && marks !== undefined && negative > marks) {
    v.fail("negativeMarks", "cannot be greater than marks.");
  }

  if (Object.keys(v.out).length === 0) {
    v.fail("body", "has no valid fields to update.");
  }

  return v.done();
};

// =====================================================
// REORDER (full list of question ids in the new order)
// =====================================================

const reorderQuestionsSchema = (body) => {
  const v = new Validator(body);

  v.uuidArray("questionIds", { required: true, min: 1, max: 500 });

  return v.done();
};

// =====================================================
// TEACHER ATTACHMENT (fields sent with the file upload)
// =====================================================

const attachmentSchema = (body) => {
  const v = new Validator(body);

  const kind = v.enumOf("kind", ATTACHMENT_KINDS);
  const questionId = v.uuid("questionId");

  if (kind === "question" && !questionId) {
    v.fail("questionId", "is required for a question attachment.");
  }

  if (kind !== "question" && questionId) {
    v.fail("questionId", "can only be used when kind is question.");
  }

  return v.done();
};

module.exports = {
  QUESTION_TYPES,
  CHOICE_TYPES,
  NEGATIVE_MARK_TYPES,
  ATTACHMENT_KINDS,
  checkOptionsForType,
  createQuestionSchema,
  updateQuestionSchema,
  reorderQuestionsSchema,
  attachmentSchema,
};