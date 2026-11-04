// =====================================================
// ASSESSMENT SERIALIZER
// =====================================================
// Controls what a STUDENT is allowed to see.
// The answer key (isCorrect, acceptedAnswers,
// explanation) must never reach a student before
// results are released.
// =====================================================

const toPlain = (item) =>
  item && typeof item.toJSON === "function" ? item.toJSON() : item;

// =====================================================
// OPTION
// =====================================================

const toStudentOption = (option, { revealAnswers = false } = {}) => {
  const o = toPlain(option);

  const result = {
    id: o.id,
    optionText: o.optionText,
    orderIndex: o.orderIndex,
  };

  if (revealAnswers) {
    result.isCorrect = o.isCorrect;
  }

  return result;
};

// =====================================================
// QUESTION
// =====================================================

const toStudentQuestion = (
  question,
  { revealAnswers = false, revealExplanations = false } = {}
) => {
  const q = toPlain(question);

  const result = {
    id: q.id,
    assessmentId: q.assessmentId,
    type: q.type,
    questionText: q.questionText,
    marks: q.marks,
    negativeMarks: q.negativeMarks,
    isRequired: q.isRequired,
    orderIndex: q.orderIndex,
    options: (q.options || []).map((option) =>
      toStudentOption(option, { revealAnswers })
    ),
  };

  if (q.attachments) {
    result.attachments = q.attachments;
  }

    if (revealAnswers) {
    result.acceptedAnswers = q.acceptedAnswers;
  }

  if (revealExplanations) {
    result.explanation = q.explanation;
  }

  return result;
};

// =====================================================
// ASSESSMENT
// =====================================================

const toStudentAssessment = (assessment) => {
  const a = toPlain(assessment);

  return {
    id: a.id,
    type: a.type,
    title: a.title,
    description: a.description,
    instructions: a.instructions,
    status: a.status,
    submissionMode: a.submissionMode,
    startAt: a.startAt,
    dueAt: a.dueAt,
    closeAt: a.closeAt,
    allowLateSubmission: a.allowLateSubmission,
    latePenaltyPercent: a.latePenaltyPercent,
    durationMinutes: a.durationMinutes,
    maxAttempts: a.maxAttempts,
    allowResubmission: a.allowResubmission,
    totalMarks: a.totalMarks,
    passingMarks: a.passingMarks,
    weightage: a.weightage,
    maxFiles: a.maxFiles,
    isGroupSubmission: a.isGroupSubmission,
    groupMinSize: a.groupMinSize,
    groupMaxSize: a.groupMaxSize,
    classSubjectId: a.classSubjectId,
    ...(a.attachments ? { attachments: a.attachments } : {}),
    ...(a.classSubject ? { classSubject: a.classSubject } : {}),
  };
};

// =====================================================
// STABLE ORDER / SHUFFLE PER SUBMISSION
// =====================================================
// Same student + same attempt always sees the same
// order, even after a page refresh.
// =====================================================

const hashSeed = (text) => {
  let hash = 2166136261;

  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
};

const seededRandom = (seed) => {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const orderForSubmission = (items, seedText, shouldShuffle) => {
  const sorted = [...items].sort(
    (a, b) => toPlain(a).orderIndex - toPlain(b).orderIndex
  );

  if (!shouldShuffle) {
    return sorted;
  }

  const random = seededRandom(hashSeed(String(seedText)));

  for (let i = sorted.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
  }

  return sorted;
};

module.exports = {
  toStudentOption,
  toStudentQuestion,
  toStudentAssessment,
  orderForSubmission,
};