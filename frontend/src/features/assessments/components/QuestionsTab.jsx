import { useState } from "react";

import styles from "./ManageTabs.module.css";

import Loader from "../../../components/common/Loader";
import  ConfirmModal  from "./ConfirmModal";
import QuestionEditor from "./QuestionEditor";

import {
  createQuestion,
  deleteQuestion,
  reorderQuestions,
  updateQuestion,
} from "../../../api/assessmentApi";

import {
  useAssessmentAction,
  useAssessmentQuestions,
} from "../hooks/useAssessmentQueries";

import { QUESTION_TYPE_LABELS } from "../constants/assessmentConstants";
import { formatMarks, getErrorMessage } from "../utils/assessmentFormat";

function QuestionsTab({ assessment }) {
  const { data, isPending, isError, error } = useAssessmentQuestions(
    assessment.id
  );

  // null | "new" | questionId
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const questions = data?.data || [];

  // Backend ka rule: closed/archived ya student kaam shuru hone ke baad
  // questions nahi badal sakte
  const locked =
    ["closed", "archived"].includes(assessment.status) ||
    (assessment.submissionCount || 0) > 0;

  const create = useAssessmentAction(
    (body) => createQuestion(assessment.id, body),
    { onSuccess: () => setEditing(null) }
  );

  const update = useAssessmentAction(
    ({ id, body }) => updateQuestion(id, body),
    { onSuccess: () => setEditing(null) }
  );

  const remove = useAssessmentAction((questionId) =>
    deleteQuestion(questionId)
  );

  const reorder = useAssessmentAction(
    (ids) => reorderQuestions(assessment.id, ids),
    { successMessage: "Order saved." }
  );

  const move = (index, delta) => {
    const target = index + delta;

    if (target < 0 || target >= questions.length) return;

    const ids = questions.map((question) => question.id);

    [ids[index], ids[target]] = [ids[target], ids[index]];

    reorder.mutate(ids);
  };

  const confirmDelete = () => {
    remove.mutate(toDelete.id, { onSettled: () => setToDelete(null) });
  };

  if (isPending) return <Loader />;

  const questionSum = questions.reduce(
    (sum, question) => sum + Number(question.marks),
    0
  );

  return (
    <>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.title}>Questions</h3>

            <p className={styles.subtitle}>
              {questions.length} question(s), {formatMarks(questionSum)} marks
              in total
              {assessment.submissionMode === "questions_and_file" &&
                `. Assessment total marks: ${formatMarks(
                  assessment.totalMarks
                )}`}
              .
            </p>
          </div>

          {!locked && editing === null && (
            <button
              type="button"
              className={styles.primary}
              onClick={() => setEditing("new")}
            >
              + Add question
            </button>
          )}
        </div>

        {locked && (
          <div className={styles.notice}>
            Questions cannot be changed anymore, because this assessment is
            closed or archived, or students have already started it.
          </div>
        )}

        {isError && (
          <div className={styles.notice}>{getErrorMessage(error)}</div>
        )}
      </div>

      {editing === "new" && (
        <QuestionEditor
          saving={create.isPending}
          onSave={create.mutate}
          onCancel={() => setEditing(null)}
        />
      )}

      {questions.length === 0 && editing !== "new" && !isError && (
        <div className={styles.empty}>
          No questions yet. Click "Add question" to create the first one.
        </div>
      )}

      {questions.map((question, index) => {
        if (editing === question.id) {
          return (
            <QuestionEditor
              key={question.id}
              question={question}
              saving={update.isPending}
              onSave={(body) => update.mutate({ id: question.id, body })}
              onCancel={() => setEditing(null)}
            />
          );
        }

        const negative = Number(question.negativeMarks || 0);

        return (
          <div key={question.id} className={styles.question}>
            <div className={styles.questionTop}>
              <span className={styles.number}>{index + 1}</span>

              <span className={styles.chip}>
                {QUESTION_TYPE_LABELS[question.type] || question.type}
              </span>

              <span className={styles.chip}>
                {formatMarks(question.marks)} marks
              </span>

              {negative > 0 && (
                <span className={styles.chip}>-{formatMarks(negative)} wrong</span>
              )}

              {!question.isRequired && (
                <span className={styles.chip}>Optional</span>
              )}

              <span className={styles.spacer} />

              {!locked && (
                <>
                  <button
                    type="button"
                    className={styles.small}
                    onClick={() => move(index, -1)}
                    disabled={index === 0 || reorder.isPending}
                    aria-label="Move up"
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    className={styles.small}
                    onClick={() => move(index, 1)}
                    disabled={
                      index === questions.length - 1 || reorder.isPending
                    }
                    aria-label="Move down"
                  >
                    ↓
                  </button>

                  <button
                    type="button"
                    className={styles.small}
                    onClick={() => setEditing(question.id)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className={`${styles.small} ${styles.smallDanger}`}
                    onClick={() => setToDelete(question)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>

            <p className={styles.questionText}>{question.questionText}</p>

            {(question.options || []).length > 0 && (
              <ul className={styles.options}>
                {question.options.map((option) => (
                  <li
                    key={option.id}
                    className={`${styles.option} ${
                      option.isCorrect ? styles.optionCorrect : ""
                    }`}
                  >
                    {option.isCorrect ? "✓" : "○"} {option.optionText}
                  </li>
                ))}
              </ul>
            )}

            {question.type === "short_answer" && (
              <span className={styles.muted}>
                {(question.acceptedAnswers || []).length > 0
                  ? `Accepted: ${question.acceptedAnswers.join(", ")}${
                      question.caseSensitive ? " (case sensitive)" : ""
                    }`
                  : "No accepted answers: graded by hand"}
              </span>
            )}

            {question.explanation && (
              <p className={styles.explanation}>
                <strong>Explanation:</strong> {question.explanation}
              </p>
            )}

            {(question.attachments || []).length > 0 && (
              <span className={styles.muted}>
                {question.attachments.length} file(s) attached (see the Files
                tab)
              </span>
            )}
          </div>
        );
      })}

      <ConfirmModal
        open={Boolean(toDelete)}
        danger
        title="Delete this question?"
        message="The question and its options are removed. This cannot be undone."
        confirmText="Delete"
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

export default QuestionsTab;