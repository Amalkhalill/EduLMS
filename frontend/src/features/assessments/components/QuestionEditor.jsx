import { useState } from "react";

import styles from "./ManageTabs.module.css";

import {
  CHOICE_TYPES,
  QUESTION_TYPES,
  QUESTION_TYPE_LABELS,
} from "../constants/assessmentConstants";

const MCQ_TYPES = ["mcq_single", "mcq_multiple"];

const emptyOption = () => ({ optionText: "", isCorrect: false });

const initialState = (question) => {
  if (!question) {
    return {
      type: "mcq_single",
      questionText: "",
      explanation: "",
      marks: "1",
      negativeMarks: "0",
      isRequired: true,
      options: [emptyOption(), emptyOption()],
      correctAnswer: true,
      acceptedText: "",
      caseSensitive: false,
    };
  }

  const savedOptions = (question.options || []).map((option) => ({
    optionText: option.optionText,
    isCorrect: Boolean(option.isCorrect),
  }));

  const isTrueFalse = question.type === "true_false";

  return {
    type: question.type,
    questionText: question.questionText || "",
    explanation: question.explanation || "",
    marks: String(Number(question.marks)),
    negativeMarks: String(Number(question.negativeMarks || 0)),
    isRequired: question.isRequired !== false,
    options:
      !isTrueFalse && savedOptions.length > 0
        ? savedOptions
        : [emptyOption(), emptyOption()],
    correctAnswer: isTrueFalse
      ? (question.options || []).some(
          (option) => option.isCorrect && option.optionText === "True"
        )
      : true,
    acceptedText: (question.acceptedAnswers || []).join("\n"),
    caseSensitive: Boolean(question.caseSensitive),
  };
};

const twoDecimals = (number) =>
  Math.abs(number * 100 - Math.round(number * 100)) < 1e-6;

const acceptedList = (text) => [
  ...new Set(
    text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
  ),
];

const validate = (v) => {
  const e = {};

  const text = v.questionText.trim();

  if (!text) e.questionText = "Question text is required.";
  else if (text.length > 10000) e.questionText = "Question text is too long.";

  const marks = Number(v.marks);

  if (v.marks.trim() === "" || !Number.isFinite(marks) || marks < 0.01 || marks > 1000) {
    e.marks = "Marks must be between 0.01 and 1000.";
  } else if (!twoDecimals(marks)) {
    e.marks = "Use at most 2 decimal places.";
  }

  if (v.explanation.length > 5000) {
    e.explanation = "Explanation is too long (max 5000 characters).";
  }

  if (CHOICE_TYPES.includes(v.type)) {
    const negative = Number(v.negativeMarks || 0);

    if (!Number.isFinite(negative) || negative < 0) {
      e.negativeMarks = "Negative marks cannot be below 0.";
    } else if (!twoDecimals(negative)) {
      e.negativeMarks = "Use at most 2 decimal places.";
    } else if (!e.marks && negative > marks) {
      e.negativeMarks = "Negative marks cannot be more than the question marks.";
    }
  }

  if (MCQ_TYPES.includes(v.type)) {
    const texts = v.options.map((option) => option.optionText.trim());
    const correct = v.options.filter((option) => option.isCorrect).length;

    if (v.options.length < 2 || v.options.length > 10) {
      e.options = "A question needs between 2 and 10 options.";
    } else if (texts.some((t) => !t)) {
      e.options = "Every option needs text.";
    } else if (new Set(texts.map((t) => t.toLowerCase())).size !== texts.length) {
      e.options = "Options must have different texts.";
    } else if (v.type === "mcq_single" && correct !== 1) {
      e.options = "Choose exactly one correct option.";
    } else if (v.type === "mcq_multiple" && correct < 1) {
      e.options = "Choose at least one correct option.";
    }
  }

  if (v.type === "short_answer") {
    const list = acceptedList(v.acceptedText);

    if (list.length > 20) {
      e.acceptedText = "At most 20 accepted answers.";
    } else if (list.some((item) => item.length > 500)) {
      e.acceptedText = "An accepted answer is too long (max 500 characters).";
    }
  }

  return e;
};

const buildPayload = (v, isEdit) => {
  const payload = {
    questionText: v.questionText.trim(),
    explanation: v.explanation.trim() || null,
    marks: Number(v.marks),
    isRequired: v.isRequired,
  };

  if (!isEdit) payload.type = v.type;

  if (CHOICE_TYPES.includes(v.type)) {
    payload.negativeMarks = Number(v.negativeMarks || 0);
  }

  if (MCQ_TYPES.includes(v.type)) {
    payload.options = v.options.map((option) => ({
      optionText: option.optionText.trim(),
      isCorrect: option.isCorrect,
    }));
  }

  if (v.type === "true_false") {
    payload.correctAnswer = v.correctAnswer;
  }

  if (v.type === "short_answer") {
    payload.acceptedAnswers = acceptedList(v.acceptedText);
    payload.caseSensitive = v.caseSensitive;
  }

  return payload;
};

// question = null  -> nayi question
// question = {...} -> edit (type badal nahi sakti)
function QuestionEditor({ question = null, saving = false, onSave, onCancel }) {
  const isEdit = Boolean(question);

  const [v, setV] = useState(() => initialState(question));
  const [errors, setErrors] = useState({});

  const isMcq = MCQ_TYPES.includes(v.type);
  const isChoice = CHOICE_TYPES.includes(v.type);

  const set = (name, value) => {
    setV((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const changeType = (type) =>
    setV((previous) => ({
      ...previous,
      type,
      options: [emptyOption(), emptyOption()],
      negativeMarks: "0",
    }));

  const setOption = (index, patch) => {
    setV((previous) => ({
      ...previous,
      options: previous.options.map((option, i) =>
        i === index ? { ...option, ...patch } : option
      ),
    }));
    setErrors((previous) => ({ ...previous, options: undefined }));
  };

  const pickSingle = (index) => {
    setV((previous) => ({
      ...previous,
      options: previous.options.map((option, i) => ({
        ...option,
        isCorrect: i === index,
      })),
    }));
    setErrors((previous) => ({ ...previous, options: undefined }));
  };

  const addOption = () =>
    setV((previous) => ({
      ...previous,
      options: [...previous.options, emptyOption()],
    }));

  const removeOption = (index) =>
    setV((previous) => ({
      ...previous,
      options: previous.options.filter((_, i) => i !== index),
    }));

  const handleSubmit = (event) => {
    event.preventDefault();

    const found = validate(v);

    setErrors(found);

    if (Object.keys(found).length > 0) return;

    onSave(buildPayload(v, isEdit));
  };

  return (
    <form className={styles.editor} onSubmit={handleSubmit} noValidate>
      <h3 className={styles.title}>
        {isEdit ? "Edit question" : "Add a question"}
      </h3>

      <div className={styles.grid}>
        <div className={styles.field}>
          <label className={styles.label}>Question type</label>

          {isEdit ? (
            <input
              className={styles.input}
              value={QUESTION_TYPE_LABELS[v.type] || v.type}
              disabled
            />
          ) : (
            <select
              className={styles.select}
              value={v.type}
              onChange={(event) => changeType(event.target.value)}
            >
              {QUESTION_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Marks</label>

          <input
            className={styles.input}
            type="number"
            min="0.01"
            max="1000"
            step="0.01"
            value={v.marks}
            onChange={(event) => set("marks", event.target.value)}
          />

          {errors.marks && <span className={styles.error}>{errors.marks}</span>}
        </div>

        {isChoice && (
          <div className={styles.field}>
            <label className={styles.label}>Negative marks (wrong answer)</label>

            <input
              className={styles.input}
              type="number"
              min="0"
              step="0.01"
              value={v.negativeMarks}
              onChange={(event) => set("negativeMarks", event.target.value)}
            />

            {errors.negativeMarks && (
              <span className={styles.error}>{errors.negativeMarks}</span>
            )}
          </div>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Question</label>

        <textarea
          className={styles.textarea}
          rows={3}
          value={v.questionText}
          onChange={(event) => set("questionText", event.target.value)}
        />

        {errors.questionText && (
          <span className={styles.error}>{errors.questionText}</span>
        )}
      </div>

      {/* ---------- MCQ options ---------- */}
      {isMcq && (
        <div className={styles.field}>
          <label className={styles.label}>
            Options{" "}
            <span className={styles.muted}>
              (
              {v.type === "mcq_single"
                ? "select the one correct answer"
                : "tick every correct answer"}
              )
            </span>
          </label>

          {v.options.map((option, index) => (
            <div key={index} className={styles.optionRow}>
              {v.type === "mcq_single" ? (
                <input
                  type="radio"
                  name="correctOption"
                  checked={option.isCorrect}
                  onChange={() => pickSingle(index)}
                  aria-label={`Option ${index + 1} is correct`}
                />
              ) : (
                <input
                  type="checkbox"
                  checked={option.isCorrect}
                  onChange={(event) =>
                    setOption(index, { isCorrect: event.target.checked })
                  }
                  aria-label={`Option ${index + 1} is correct`}
                />
              )}

              <input
                className={styles.input}
                value={option.optionText}
                placeholder={`Option ${index + 1}`}
                onChange={(event) =>
                  setOption(index, { optionText: event.target.value })
                }
              />

              <button
                type="button"
                className={`${styles.small} ${styles.smallDanger}`}
                onClick={() => removeOption(index)}
                disabled={v.options.length <= 2}
              >
                Remove
              </button>
            </div>
          ))}

          <div>
            <button
              type="button"
              className={styles.small}
              onClick={addOption}
              disabled={v.options.length >= 10}
            >
              + Add option
            </button>
          </div>

          {errors.options && (
            <span className={styles.error}>{errors.options}</span>
          )}
        </div>
      )}

      {/* ---------- True / False ---------- */}
      {v.type === "true_false" && (
        <div className={styles.field}>
          <label className={styles.label}>Correct answer</label>

          <label className={styles.check}>
            <input
              type="radio"
              name="correctAnswer"
              checked={v.correctAnswer === true}
              onChange={() => set("correctAnswer", true)}
            />
            True
          </label>

          <label className={styles.check}>
            <input
              type="radio"
              name="correctAnswer"
              checked={v.correctAnswer === false}
              onChange={() => set("correctAnswer", false)}
            />
            False
          </label>
        </div>
      )}

      {/* ---------- Short answer ---------- */}
      {v.type === "short_answer" && (
        <div className={styles.field}>
          <label className={styles.label}>
            Accepted answers{" "}
            <span className={styles.muted}>(one per line, optional)</span>
          </label>

          <textarea
            className={styles.textarea}
            rows={3}
            value={v.acceptedText}
            onChange={(event) => set("acceptedText", event.target.value)}
            placeholder={"Islamabad"}
          />

          <span className={styles.muted}>
            With accepted answers the system grades automatically. Leave empty
            to grade by hand.
          </span>

          {errors.acceptedText && (
            <span className={styles.error}>{errors.acceptedText}</span>
          )}

          <label className={styles.check}>
            <input
              type="checkbox"
              checked={v.caseSensitive}
              onChange={(event) => set("caseSensitive", event.target.checked)}
            />
            Case sensitive
          </label>
        </div>
      )}

      {(v.type === "long_answer" || v.type === "file_upload") && (
        <div className={styles.info}>
          {v.type === "long_answer"
            ? "Long answers are graded by hand."
            : "The student uploads a file. You grade it by hand."}
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.label}>
          Explanation{" "}
          <span className={styles.muted}>
            (optional, shown after results if you allow it)
          </span>
        </label>

        <textarea
          className={styles.textarea}
          rows={2}
          value={v.explanation}
          onChange={(event) => set("explanation", event.target.value)}
        />

        {errors.explanation && (
          <span className={styles.error}>{errors.explanation}</span>
        )}
      </div>

      <label className={styles.check}>
        <input
          type="checkbox"
          checked={v.isRequired}
          onChange={(event) => set("isRequired", event.target.checked)}
        />
        Students must answer this question
      </label>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.secondary}
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>

        <button type="submit" className={styles.primary} disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save question" : "Add question"}
        </button>
      </div>
    </form>
  );
}

export default QuestionEditor;