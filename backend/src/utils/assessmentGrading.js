// =====================================================
// ASSESSMENT GRADING HELPERS
// =====================================================
// Pure functions: no database, no side effects.
// The services call these and then save the numbers.
// =====================================================

const round2 = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const toPlain = (item) =>
  item && typeof item.toJSON === "function" ? item.toJSON() : item;

const normalizeText = (text, caseSensitive = false) => {
  const value = String(text ?? "").trim().replace(/\s+/g, " ");

  return caseSensitive ? value : value.toLowerCase();
};

// =====================================================
// CAN THIS QUESTION BE GRADED BY THE SYSTEM?
// =====================================================

const isAutoGradable = (question) => {
  const q = toPlain(question);

  if (["mcq_single", "mcq_multiple", "true_false"].includes(q.type)) {
    return true;
  }

  if (q.type === "short_answer") {
    return (
      Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0
    );
  }

  return false;
};

// =====================================================
// GRADE ONE ANSWER
// =====================================================
// Returns:
//   autoGraded   → true when the system decided the marks
//   marksAwarded → number, or null when a teacher must grade
//   isCorrect    → true / false, or null
//
// Rules:
//   - No answer = 0 marks, no negative marking.
//   - Wrong MCQ = minus negativeMarks.
//   - mcq_multiple is all-or-nothing (exact set match).
// =====================================================

const gradeAnswer = (question, answer) => {
  const q = toPlain(question);

  if (!isAutoGradable(q)) {
    return { autoGraded: false, marksAwarded: null, isCorrect: null };
  }

  const marks = Number(q.marks);
  const negative = Number(q.negativeMarks || 0);

  // ---------- MCQ / TRUE-FALSE ----------
  if (["mcq_single", "mcq_multiple", "true_false"].includes(q.type)) {
    const selected = Array.isArray(answer?.selectedOptionIds)
      ? [...new Set(answer.selectedOptionIds.map(String))]
      : [];

    if (selected.length === 0) {
      return { autoGraded: true, marksAwarded: 0, isCorrect: false };
    }

    const correctIds = (q.options || [])
      .filter((option) => toPlain(option).isCorrect)
      .map((option) => String(toPlain(option).id));

    const sameSize = selected.length === correctIds.length;
    const allCorrect = selected.every((id) => correctIds.includes(id));

    if (sameSize && allCorrect) {
      return {
        autoGraded: true,
        marksAwarded: round2(marks),
        isCorrect: true,
      };
    }

    return {
      autoGraded: true,
      marksAwarded: round2(-negative),
      isCorrect: false,
    };
  }

  // ---------- SHORT ANSWER ----------
  const given = normalizeText(answer?.answerText, q.caseSensitive);

  if (!given) {
    return { autoGraded: true, marksAwarded: 0, isCorrect: false };
  }

  const matches = q.acceptedAnswers.some(
    (accepted) => normalizeText(accepted, q.caseSensitive) === given
  );

  return {
    autoGraded: true,
    marksAwarded: matches ? round2(marks) : 0,
    isCorrect: matches,
  };
};

// =====================================================
// SUM ANSWER MARKS FOR ONE SUBMISSION
// =====================================================
// A question with no saved answer counts as 0.
// A manual question with an answer but no marks yet
// is "pending".
// =====================================================

const sumAnswerMarks = (questions, answers) => {
  const answerByQuestion = new Map();

  for (const answer of answers) {
    const plain = toPlain(answer);
    answerByQuestion.set(String(plain.questionId), plain);
  }

  let autoMarks = 0;
  let manualMarks = 0;
  let pendingManualCount = 0;

  for (const question of questions) {
    const q = toPlain(question);
    const answer = answerByQuestion.get(String(q.id));

    if (!answer) {
      continue;
    }

    const hasMarks =
      answer.marksAwarded !== null && answer.marksAwarded !== undefined;

    if (!hasMarks) {
      if (!isAutoGradable(q)) {
        pendingManualCount += 1;
      }
      continue;
    }

    const isManualBucket =
      answer.gradingSource === "manual" || !isAutoGradable(q);

    if (isManualBucket) {
      manualMarks += Number(answer.marksAwarded);
    } else {
      autoMarks += Number(answer.marksAwarded);
    }
  }

  return {
    autoMarks: round2(autoMarks),
    manualMarks: round2(manualMarks),
    pendingManualCount,
  };
};

// =====================================================
// BUILD FINAL RESULT NUMBERS
// =====================================================
// final = (auto + manual) - late penalty
// Final marks are kept between 0 and totalMarks.
// =====================================================

const buildResultNumbers = ({
  autoMarks = 0,
  manualMarks = 0,
  totalMarks,
  passingMarks = null,
  latePenaltyPercent = 0,
  isLate = false,
}) => {
  const total = Number(totalMarks);
  const raw = round2(Number(autoMarks) + Number(manualMarks));

  const latePenaltyMarks =
    isLate && raw > 0
      ? round2((raw * Number(latePenaltyPercent)) / 100)
      : 0;

  let finalMarks = round2(raw - latePenaltyMarks);
  finalMarks = Math.min(Math.max(finalMarks, 0), total);

  const percentage =
    total > 0 ? round2((finalMarks / total) * 100) : null;

  const isPassed =
    passingMarks === null || passingMarks === undefined
      ? null
      : finalMarks >= Number(passingMarks);

  return {
    autoMarks: round2(autoMarks),
    manualMarks: round2(manualMarks),
    latePenaltyMarks,
    finalMarks,
    totalMarks: round2(total),
    percentage,
    isPassed,
  };
};

// =====================================================
// OPTIONAL LETTER GRADE
// =====================================================
// Default scale. Change the limits to match
// your school's grading policy.
// =====================================================

const getLetterGrade = (percentage) => {
  if (percentage === null || percentage === undefined) {
    return null;
  }

  const p = Number(percentage);

  if (p >= 90) return "A+";
  if (p >= 80) return "A";
  if (p >= 70) return "B";
  if (p >= 60) return "C";
  if (p >= 50) return "D";

  return "F";
};

module.exports = {
  round2,
  normalizeText,
  isAutoGradable,
  gradeAnswer,
  sumAnswerMarks,
  buildResultNumbers,
  getLetterGrade,
};