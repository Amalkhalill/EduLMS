// =====================================================
// QUESTION SERVICE
// =====================================================
// Add, edit, delete, reorder and list the questions of an
// assessment. Keeps the assessment total marks in sync.
//
// Marks rule (by submission mode):
//   questions          → totalMarks = sum of question marks
//                        (calculated automatically)
//   questions_and_file → totalMarks is set by the teacher and
//                        must be >= sum of question marks. The
//                        rest is for the file deliverable.
//   file               → no questions are allowed
// =====================================================

const { Op } = require("sequelize");

const { sequelize } = require("../config/database");

const {
  AssessmentQuestion,
  AssessmentQuestionOption,
  AssessmentAttachment,
} = require("../models");

const AppError = require("../utils/AppError");
const access = require("../utils/assessmentAccess");
const { round2 } = require("../utils/assessmentGrading");
const { removeStoredFile } = require("../middleware/assessmentUpload");
const { hasStudentWork } = require("./assessmentService");

const {
  CHOICE_TYPES,
  NEGATIVE_MARK_TYPES,
  checkOptionsForType,
} = require("../validators/questionValidators");

// =====================================================
// HELPERS
// =====================================================

// Questions can only change while no student has started.
const assertQuestionsEditable = async (assessment) => {
  if (["closed", "archived"].includes(assessment.status)) {
    throw new AppError(
      "The questions of a closed or archived assessment cannot be changed.",
      409,
      "ASSESSMENT_NOT_EDITABLE"
    );
  }

  if (await hasStudentWork(assessment.id)) {
    throw new AppError(
      "Questions cannot be changed after students have started this assessment.",
      409,
      "ASSESSMENT_HAS_SUBMISSIONS"
    );
  }
};

// Options saved in the database.
// - true_false → always two options built from correctAnswer
// - mcq        → the options sent by the teacher
// Returns null when there is nothing to change.
const buildOptionsPayload = (type, data) => {
  if (type === "true_false") {
    if (data.correctAnswer === undefined) return null;

    return [
      { optionText: "True", isCorrect: data.correctAnswer === true, orderIndex: 0 },
      { optionText: "False", isCorrect: data.correctAnswer !== true, orderIndex: 1 },
    ];
  }

  if (Array.isArray(data.options)) {
    return data.options.map((option, index) => ({
      optionText: option.optionText,
      isCorrect: option.isCorrect === true,
      orderIndex: index,
    }));
  }

  return null;
};

const questionInclude = () => [
  { model: AssessmentQuestionOption, as: "options" },
  { model: AssessmentAttachment, as: "attachments" },
];

const getQuestionWithOptions = (questionId) =>
  AssessmentQuestion.findByPk(questionId, {
    include: questionInclude(),
    order: [
      [{ model: AssessmentQuestionOption, as: "options" }, "orderIndex", "ASC"],
    ],
  });

// Keeps assessment.totalMarks correct after questions change.
const syncTotalMarks = async (assessment, transaction) => {
  const sum = round2(
    Number(
      (await AssessmentQuestion.sum("marks", {
        where: { assessmentId: assessment.id },
        transaction,
      })) || 0
    )
  );

  if (assessment.submissionMode === "questions") {
    const changes = {};

    if (Number(assessment.totalMarks) !== sum) {
      changes.totalMarks = sum;
    }

    // A passing mark above the new total is no longer valid.
    // It is cleared so the teacher can set it again.
    if (
      assessment.status !== "draft" &&
      assessment.passingMarks !== null &&
      Number(assessment.passingMarks) > sum
    ) {
      changes.passingMarks = null;
    }

    if (Object.keys(changes).length > 0) {
      await assessment.update(changes, { transaction });
    }

    return;
  }

  if (
    assessment.submissionMode === "questions_and_file" &&
    sum > Number(assessment.totalMarks)
  ) {
    throw new AppError(
      `The questions add up to ${sum} marks, which is more than the total marks (${Number(
        assessment.totalMarks
      )}). Increase the total marks first.`,
      400,
      "TOTAL_MARKS_TOO_LOW"
    );
  }
};

// Moves one question to a new position and renumbers the rest.
const moveQuestion = async (assessmentId, questionId, newIndex, transaction) => {
  const all = await AssessmentQuestion.findAll({
    where: { assessmentId },
    attributes: ["id", "orderIndex"],
    order: [["orderIndex", "ASC"]],
    transaction,
  });

  const ids = all.map((question) => question.id);
  const from = ids.indexOf(questionId);

  if (from === -1) return;

  ids.splice(from, 1);
  ids.splice(Math.min(Math.max(newIndex, 0), ids.length), 0, questionId);

  const current = new Map(all.map((q) => [q.id, q.orderIndex]));

  for (let index = 0; index < ids.length; index += 1) {
    if (current.get(ids[index]) !== index) {
      await AssessmentQuestion.update(
        { orderIndex: index },
        { where: { id: ids[index] }, transaction }
      );
    }
  }
};

// Makes orderIndex 0,1,2... again (after a delete).
const renumberQuestions = async (assessmentId, transaction) => {
  const all = await AssessmentQuestion.findAll({
    where: { assessmentId },
    attributes: ["id", "orderIndex"],
    order: [["orderIndex", "ASC"]],
    transaction,
  });

  for (let index = 0; index < all.length; index += 1) {
    if (all[index].orderIndex !== index) {
      await AssessmentQuestion.update(
        { orderIndex: index },
        { where: { id: all[index].id }, transaction }
      );
    }
  }
};

// =====================================================
// LIST (manager view, with answer key)
// =====================================================

const listQuestionsService = async (currentUser, assessmentId) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  return AssessmentQuestion.findAll({
    where: { assessmentId: assessment.id },
    include: questionInclude(),
    order: [
      ["orderIndex", "ASC"],
      [{ model: AssessmentQuestionOption, as: "options" }, "orderIndex", "ASC"],
    ],
  });
};

// =====================================================
// CREATE
// =====================================================

const createQuestionService = async (currentUser, assessmentId, data) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  await assertQuestionsEditable(assessment);

  if (assessment.submissionMode === "file") {
    throw new AppError(
      "This assessment accepts file submission only, so it cannot have questions.",
      400,
      "QUESTIONS_NOT_ALLOWED"
    );
  }

  const type = data.type;
  const options = buildOptionsPayload(type, data);

  const values = {
    assessmentId: assessment.id,
    type,
    questionText: data.questionText,
    explanation: data.explanation ?? null,
    marks: data.marks,
    negativeMarks: NEGATIVE_MARK_TYPES.includes(type)
      ? data.negativeMarks ?? 0
      : 0,
    acceptedAnswers:
      type === "short_answer" && data.acceptedAnswers?.length > 0
        ? data.acceptedAnswers
        : null,
    caseSensitive: type === "short_answer" ? data.caseSensitive === true : false,
    isRequired: data.isRequired !== undefined ? data.isRequired : true,
  };

  const created = await sequelize.transaction(async (transaction) => {
    const count = await AssessmentQuestion.count({
      where: { assessmentId: assessment.id },
      transaction,
    });

    // New questions go to the end unless a position is given.
    let orderIndex = count;

    if (data.orderIndex !== undefined && data.orderIndex < count) {
      orderIndex = data.orderIndex;

      await AssessmentQuestion.increment("orderIndex", {
        by: 1,
        where: {
          assessmentId: assessment.id,
          orderIndex: { [Op.gte]: orderIndex },
        },
        transaction,
      });
    }

    const question = await AssessmentQuestion.create(
      { ...values, orderIndex },
      { transaction }
    );

    if (options) {
      await AssessmentQuestionOption.bulkCreate(
        options.map((option) => ({ ...option, questionId: question.id })),
        { transaction }
      );
    }

    await syncTotalMarks(assessment, transaction);

    return question;
  });

  return getQuestionWithOptions(created.id);
};

// =====================================================
// UPDATE
// =====================================================

const updateQuestionService = async (currentUser, questionId, data) => {
  const question = await AssessmentQuestion.findByPk(questionId);

  if (!question) {
    throw new AppError("Question not found.", 404, "QUESTION_NOT_FOUND");
  }

  const assessment = await access.loadAssessmentForManager(
    currentUser,
    question.assessmentId
  );

  await assertQuestionsEditable(assessment);

  const type = question.type;

  // ---------- marks ----------
  const marks = data.marks !== undefined ? data.marks : Number(question.marks);

  const negative =
    data.negativeMarks !== undefined
      ? data.negativeMarks
      : Number(question.negativeMarks);

  if (negative > marks) {
    throw new AppError(
      "Negative marks cannot be greater than marks.",
      400,
      "NEGATIVE_MARKS_TOO_HIGH"
    );
  }

  if (!NEGATIVE_MARK_TYPES.includes(type) && negative > 0) {
    throw new AppError(
      "Negative marks are only allowed for choice questions.",
      400,
      "NEGATIVE_MARKS_NOT_ALLOWED"
    );
  }

  // ---------- short answer fields ----------
  if (
    type !== "short_answer" &&
    ((data.acceptedAnswers && data.acceptedAnswers.length > 0) ||
      data.caseSensitive === true)
  ) {
    throw new AppError(
      "Accepted answers are only used by short answer questions.",
      400,
      "ACCEPTED_ANSWERS_NOT_ALLOWED"
    );
  }

  // ---------- options ----------
  let newOptions = null;

  if (type === "true_false") {
    if (data.options !== undefined) {
      throw new AppError(
        "Use correctAnswer to change a true/false question.",
        400,
        "VALIDATION_ERROR"
      );
    }

    newOptions = buildOptionsPayload(type, data);
  } else if (CHOICE_TYPES.includes(type)) {
    if (data.correctAnswer !== undefined) {
      throw new AppError(
        "correctAnswer is only for true/false questions.",
        400,
        "VALIDATION_ERROR"
      );
    }

    newOptions = buildOptionsPayload(type, data);

    if (newOptions) {
      const message = checkOptionsForType(type, newOptions);

      if (message) {
        throw new AppError(`options ${message}`, 400, "VALIDATION_ERROR");
      }
    }
  } else if (
    (data.options && data.options.length > 0) ||
    data.correctAnswer !== undefined
  ) {
    throw new AppError(
      "This question type does not have options.",
      400,
      "VALIDATION_ERROR"
    );
  }

  // ---------- fields to save ----------
  const changes = {};

  if (data.questionText !== undefined) changes.questionText = data.questionText;
  if (data.explanation !== undefined) changes.explanation = data.explanation;
  if (data.marks !== undefined) changes.marks = data.marks;
  if (data.negativeMarks !== undefined) changes.negativeMarks = data.negativeMarks;
  if (data.isRequired !== undefined) changes.isRequired = data.isRequired;

  if (type === "short_answer") {
    if (data.caseSensitive !== undefined) {
      changes.caseSensitive = data.caseSensitive;
    }

    if (data.acceptedAnswers !== undefined) {
      changes.acceptedAnswers =
        data.acceptedAnswers.length > 0 ? data.acceptedAnswers : null;
    }
  }

  await sequelize.transaction(async (transaction) => {
    if (Object.keys(changes).length > 0) {
      await question.update(changes, { transaction });
    }

    if (newOptions) {
      await AssessmentQuestionOption.destroy({
        where: { questionId: question.id },
        transaction,
      });

      await AssessmentQuestionOption.bulkCreate(
        newOptions.map((option) => ({ ...option, questionId: question.id })),
        { transaction }
      );
    }

    if (data.orderIndex !== undefined) {
      await moveQuestion(
        assessment.id,
        question.id,
        data.orderIndex,
        transaction
      );
    }

    if (data.marks !== undefined) {
      await syncTotalMarks(assessment, transaction);
    }
  });

  return getQuestionWithOptions(question.id);
};

// =====================================================
// DELETE
// =====================================================

const deleteQuestionService = async (currentUser, questionId) => {
  const question = await AssessmentQuestion.findByPk(questionId);

  if (!question) {
    throw new AppError("Question not found.", 404, "QUESTION_NOT_FOUND");
  }

  const assessment = await access.loadAssessmentForManager(
    currentUser,
    question.assessmentId
  );

  await assertQuestionsEditable(assessment);
    if (assessment.status !== "draft") {
    const total = await AssessmentQuestion.count({
      where: { assessmentId: assessment.id },
    });

    if (total <= 1) {
      throw new AppError(
        "A scheduled or published assessment must keep at least one question. Add another question first.",
        409,
        "LAST_QUESTION"
      );
    }
  }

  const attachments = await AssessmentAttachment.findAll({
    where: { questionId: question.id },
    attributes: ["storedName"],
  });

  await sequelize.transaction(async (transaction) => {
    // Options and question attachments are removed by the database.
    await question.destroy({ transaction });

    await renumberQuestions(assessment.id, transaction);
    await syncTotalMarks(assessment, transaction);
  });

  await Promise.all(
    attachments.map((attachment) => removeStoredFile(attachment.storedName))
  );

  return { message: "Question deleted successfully." };
};

// =====================================================
// REORDER
// =====================================================

const reorderQuestionsService = async (
  currentUser,
  assessmentId,
  questionIds
) => {
  const assessment = await access.loadAssessmentForManager(
    currentUser,
    assessmentId
  );

  await assertQuestionsEditable(assessment);

  const existing = await AssessmentQuestion.findAll({
    where: { assessmentId: assessment.id },
    attributes: ["id"],
  });

  const existingIds = existing.map((question) => String(question.id)).sort();
  const sentIds = questionIds.map(String).sort();

  if (
    existingIds.length !== sentIds.length ||
    existingIds.some((id, index) => id !== sentIds[index])
  ) {
    throw new AppError(
      "Send every question of this assessment exactly once.",
      400,
      "INVALID_QUESTION_LIST"
    );
  }

  await sequelize.transaction(async (transaction) => {
    for (let index = 0; index < questionIds.length; index += 1) {
      await AssessmentQuestion.update(
        { orderIndex: index },
        { where: { id: questionIds[index] }, transaction }
      );
    }
  });

  return listQuestionsService(currentUser, assessment.id);
};

module.exports = {
  assertQuestionsEditable,
  buildOptionsPayload,
  syncTotalMarks,
  listQuestionsService,
  createQuestionService,
  updateQuestionService,
  deleteQuestionService,
  reorderQuestionsService,
};