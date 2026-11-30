import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import styles from "../components/SubmissionViews.module.css";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";
import ConfirmModal from "../components/ConfirmModal";
import StatusBadge from "../components/StatusBadge";

import {
  downloadSubmissionFile,
  finalizeSubmission,
  gradeAnswers,
  withdrawResults,
} from "../../../api/assessmentApi";

import {
  useAssessmentAction,
  useSubmissionForGrading,
} from "../hooks/useAssessmentQueries";

import {
  CHOICE_TYPES,
  MODES_WITH_FILES,
  MODES_WITH_QUESTIONS,
  QUESTION_TYPE_LABELS,
  isManager,
} from "../constants/assessmentConstants";

import {
  formatBytes,
  formatDateTime,
  formatMarks,
  fullName,
  getErrorMessage,
} from "../utils/assessmentFormat";

const twoDecimals = (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;

const isAutoGraded = (question) =>
  CHOICE_TYPES.includes(question.type) ||
  (question.type === "short_answer" &&
    (question.acceptedAnswers || []).length > 0);

const markText = (value) =>
  value === null || value === undefined ? "" : String(Number(value));

// =====================================================
// BODY (data aane ke baad)
// =====================================================

function GradeBody({ data, assessmentId }) {
  const navigate = useNavigate();

  const { assessment, submission, questions, answers, files, contributions, results, history } =
    data;

  const usesQuestions = MODES_WITH_QUESTIONS.includes(assessment.submissionMode);
  const usesFiles = MODES_WITH_FILES.includes(assessment.submissionMode);

  const isCurrent = submission.status === "submitted";
  const releasedIds = results.filter((r) => r.isReleased).map((r) => r.studentId);
  const anyReleased = releasedIds.length > 0;
  const readOnly = !isCurrent || anyReleased;

  const cap = Number(assessment.fileMarksCap || 0);

  const answerByQuestion = useMemo(
    () => new Map(answers.map((a) => [String(a.questionId), a])),
    [answers]
  );

  // ---------- state: sawal ke marks ----------
  const [marks, setMarks] = useState(() => {
    const map = {};

    questions.forEach((question) => {
      const answer = answerByQuestion.get(String(question.id));

      map[question.id] = {
        marks: markText(answer?.marksAwarded),
        feedback: answer?.feedback || "",
        dirty: false,
      };
    });

    return map;
  });

  // auto-graded sawal jin ke marks teacher badalna chahta hai
  const [overriding, setOverriding] = useState(() => new Set());

  // ---------- state: har result ka finalize form ----------
  const [forms, setForms] = useState(() => {
    const map = {};

    results.forEach((result) => {
      const hasFileMarks =
        result.status === "graded" || Number(result.fileMarks || 0) > 0;

      map[result.studentId] = {
        manualMarks: hasFileMarks ? markText(result.fileMarks) : "",
        feedback: result.feedback || "",
        grade: result.grade || "",
      };
    });

    return map;
  });

  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  const saveGrades = useAssessmentAction((body) =>
    gradeAnswers(assessmentId, submission.id, body)
  );

  const finalize = useAssessmentAction((body) =>
    finalizeSubmission(assessmentId, submission.id, body),{
      onSuccess: () => {
      navigate(`/dashboard/assessments/${assessmentId}/manage?tab=results`);
    },
    }
  );

  const withdraw = useAssessmentAction(
    () => withdrawResults(assessmentId, { studentIds: releasedIds }),
    { onSuccess: () => setConfirmWithdraw(false) }
  );

  const dirtyCount = Object.values(marks).filter((item) => item.dirty).length;

  const setMark = (questionId, patch) =>
    setMarks((previous) => ({
      ...previous,
      [questionId]: { ...previous[questionId], ...patch, dirty: true },
    }));

  const setForm = (studentId, patch) =>
    setForms((previous) => ({
      ...previous,
      [studentId]: { ...previous[studentId], ...patch },
    }));

  const questionHasAnswer = (question) => {
    const answer = answerByQuestion.get(String(question.id));

    if (answer) return true;

    return files.some((file) => String(file.questionId) === String(question.id));
  };

  // Jin sawalon ke marks abhi baqi hain (sirf hint)
  const pendingQuestions = questions.filter((question) => {
    if (isAutoGraded(question) || !questionHasAnswer(question)) return false;

    return marks[question.id]?.marks.trim() === "";
  });

  // =====================================================
  // SAVE QUESTION MARKS
  // =====================================================

  const handleSaveGrades = () => {
    const entries = [];

    for (const question of questions) {
      const item = marks[question.id];

      if (!item?.dirty) continue;

      if (item.marks.trim() === "") {
        toast.error(
          `Enter marks for question ${questions.indexOf(question) + 1}, or leave it unchanged.`
        );
        return;
      }

      const value = Number(item.marks);
      const number = questions.indexOf(question) + 1;

      if (!Number.isFinite(value) || value < 0) {
        toast.error(`Question ${number}: marks cannot be below 0.`);
        return;
      }

      if (value > Number(question.marks)) {
        toast.error(
          `Question ${number}: marks cannot be more than ${formatMarks(question.marks)}.`
        );
        return;
      }

      if (!twoDecimals(value)) {
        toast.error(`Question ${number}: use at most 2 decimal places.`);
        return;
      }

      entries.push({
        questionId: question.id,
        marksAwarded: value,
        feedback: item.feedback.trim() || null,
      });
    }

    if (entries.length === 0) {
      toast.info("There are no changes to save.");
      return;
    }

    saveGrades.mutate(
      { answers: entries },
      {
        onSuccess: () =>
          setMarks((previous) => {
            const next = { ...previous };

            entries.forEach((entry) => {
              next[entry.questionId] = {
                ...next[entry.questionId],
                dirty: false,
              };
            });

            return next;
          }),
      }
    );
  };

  // =====================================================
  // FINALIZE
  // =====================================================

  const handleFinalize = () => {
    if (dirtyCount > 0) {
      toast.error("Save the question marks first.");
      return;
    }

    if (pendingQuestions.length > 0) {
      toast.error(
        `${pendingQuestions.length} answer(s) still need marks. Grade them first.`
      );
      return;
    }

    const list = [];

    for (const result of results) {
      const form = forms[result.studentId];
      const name = fullName(result.student);
      const entry = { studentId: result.studentId };

      if (usesFiles && cap > 0) {
        const text = String(form.manualMarks ?? "").trim();
        const value = Number(text);

        if (text === "" || !Number.isFinite(value) || value < 0) {
          toast.error(`${name}: enter the marks for the file work (0 to ${cap}).`);
          return;
        }

        if (value > cap) {
          toast.error(`${name}: file marks cannot be more than ${cap}.`);
          return;
        }

        if (!twoDecimals(value)) {
          toast.error(`${name}: use at most 2 decimal places.`);
          return;
        }

        entry.manualMarks = value;
      }

      if (form.grade.trim().length > 10) {
        toast.error(`${name}: grade can be at most 10 characters.`);
        return;
      }

      entry.feedback = form.feedback.trim() || null;
      entry.grade = form.grade.trim() || null;

      list.push(entry);
    }

    finalize.mutate({ results: list });
  };

  const handleDownload = async (file) => {
    try {
      await downloadSubmissionFile(file.id, file.originalName);
    } catch (error) {
      toast.error(getErrorMessage(error, "Download failed."));
    }
  };

  const renderFiles = (list) =>
    list.length > 0 && (
      <ul className={styles.fileList}>
        {list.map((file) => (
          <li key={file.id} className={styles.fileRow}>
            <span className={styles.fileName}>{file.originalName}</span>
            <span className={styles.muted}>{formatBytes(file.sizeBytes)}</span>

            <button
              type="button"
              className={styles.small}
              onClick={() => handleDownload(file)}
            >
              Download
            </button>
          </li>
        ))}
      </ul>
    );

  const owner = submission.group
    ? `Group: ${submission.group.name}`
    : fullName(submission.student);

  const mainFiles = files.filter((file) => !file.questionId);

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.back}
        onClick={() =>
          navigate(`/dashboard/assessments/${assessmentId}/manage?tab=submissions`)
        }
      >
        ← Back to submissions
      </button>

      <div className={styles.header}>
        <h1>{owner}</h1>

        <p>
          {assessment.title} · Attempt {submission.attemptNumber} · Submitted{" "}
          {formatDateTime(submission.submittedAt)} · Total{" "}
          {formatMarks(assessment.totalMarks)} marks
        </p>
      </div>

      <div className={styles.flags}>
        <StatusBadge value={submission.gradingStatus} kind="grading" />

        {submission.isLate && (
          <span className={`${styles.chip} ${styles.chipWarn}`}>
            Late ({formatMarks(assessment.latePenaltyPercent)}% penalty)
          </span>
        )}

        {submission.autoSubmitted && (
          <span className={`${styles.chip} ${styles.chipWarn}`}>
            Submitted automatically
          </span>
        )}
      </div>

      {!isCurrent && (
        <div className={styles.notice}>
          This attempt was replaced by a newer one, so it is shown for reading
          only. Grade the latest attempt.
        </div>
      )}

      {isCurrent && anyReleased && (
        <div className={styles.notice}>
          A result of this submission is already released to the student. To
          change marks, withdraw the released result first.
          <div style={{ marginTop: 10 }}>
            <button
              type="button"
              className={styles.danger}
              onClick={() => setConfirmWithdraw(true)}
            >
              Withdraw released results
            </button>
          </div>
        </div>
      )}

      {history.length > 1 && (
        <div className={styles.filters}>
          <select
            className={styles.select}
            value={submission.id}
            onChange={(event) =>
              navigate(
                `/dashboard/assessments/${assessmentId}/submissions/${event.target.value}/grade`
              )
            }
          >
            {history.map((item) => (
              <option key={item.id} value={item.id}>
                Attempt {item.attemptNumber} ({item.status})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* ================= QUESTIONS ================= */}
      {usesQuestions &&
        questions.map((question, index) => {
          const answer = answerByQuestion.get(String(question.id));
          const picked = answer?.selectedOptionIds || [];
          const hasText = Boolean(answer?.answerText?.trim());
          const questionFiles = files.filter(
            (file) => String(file.questionId) === String(question.id)
          );

          const auto = isAutoGraded(question);
          const overridingThis = overriding.has(question.id);
          const showInput = !readOnly && (!auto || overridingThis);
          const item = marks[question.id];

          return (
            <div key={question.id} className={styles.question}>
              <div className={styles.qTop}>
                <span className={styles.number}>{index + 1}</span>

                <span className={styles.chip}>
                  {QUESTION_TYPE_LABELS[question.type] || question.type}
                </span>

                <span className={styles.spacer} />

                <span className={styles.chip}>
                  {answer?.marksAwarded != null
                    ? formatMarks(answer.marksAwarded)
                    : "—"}{" "}
                  / {formatMarks(question.marks)}
                </span>

                {answer?.gradingSource && (
                  <span className={styles.chip}>
                    {answer.gradingSource === "auto" ? "Auto" : "Manual"}
                  </span>
                )}
              </div>

              <p className={styles.qText}>{question.questionText}</p>

              {(question.options || []).length > 0 && (
                <ul className={styles.options}>
                  {question.options.map((option) => {
                    const isPicked = picked.includes(option.id);

                    return (
                      <li
                        key={option.id}
                        className={`${styles.option} ${
                          isPicked ? styles.optionPicked : ""
                        } ${option.isCorrect ? styles.optionCorrect : ""}`}
                      >
                        {isPicked ? "●" : "○"} {option.optionText}
                        {isPicked && (
                          <span className={styles.muted}>(student)</span>
                        )}
                        {option.isCorrect && (
                          <span className={styles.muted}>✓ correct</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {(question.type === "short_answer" ||
                question.type === "long_answer") &&
                (hasText ? (
                  <p className={styles.answerBox}>{answer.answerText}</p>
                ) : (
                  <span className={styles.muted}>Not answered</span>
                ))}

              {question.type === "short_answer" &&
                (question.acceptedAnswers || []).length > 0 && (
                  <span className={styles.muted}>
                    Accepted answers: {question.acceptedAnswers.join(", ")}
                  </span>
                )}

              {question.type === "file_upload" &&
                (questionFiles.length > 0 ? (
                  renderFiles(questionFiles)
                ) : (
                  <span className={styles.muted}>No file uploaded</span>
                ))}

              {/* ---------- marks ---------- */}
              {auto && !showInput && !readOnly && (
                <div>
                  <button
                    type="button"
                    className={styles.small}
                    onClick={() =>
                      setOverriding((previous) => new Set(previous).add(question.id))
                    }
                  >
                    Change marks
                  </button>
                </div>
              )}

              {showInput && (
                <div className={styles.gradeBox}>
                  <div className={styles.gradeRow}>
                    <label className={styles.label}>
                      Marks (0 to {formatMarks(question.marks)})
                    </label>

                    <input
                      className={`${styles.input} ${styles.marksInput}`}
                      type="number"
                      min="0"
                      max={Number(question.marks)}
                      step="0.01"
                      value={item.marks}
                      onChange={(event) =>
                        setMark(question.id, { marks: event.target.value })
                      }
                    />
                  </div>

                  <textarea
                    className={styles.textarea}
                    rows={2}
                    placeholder="Feedback for this answer (optional)"
                    value={item.feedback}
                    onChange={(event) =>
                      setMark(question.id, { feedback: event.target.value })
                    }
                  />
                </div>
              )}

              {answer?.feedback && !showInput && (
                <p className={styles.feedback}>
                  <strong>Feedback:</strong> {answer.feedback}
                </p>
              )}
            </div>
          );
        })}

      {usesQuestions && !readOnly && (
        <div className={styles.card}>
          <div className={styles.gradeRow}>
            <button
              type="button"
              className={styles.primary}
              onClick={handleSaveGrades}
              disabled={saveGrades.isPending || dirtyCount === 0}
            >
              {saveGrades.isPending ? "Saving..." : "Save question marks"}
            </button>

            <span className={styles.muted}>
              {dirtyCount > 0
                ? `${dirtyCount} question(s) changed, not saved yet.`
                : pendingQuestions.length > 0
                ? `${pendingQuestions.length} answer(s) still need marks.`
                : "All answered questions have marks."}
            </span>
          </div>
        </div>
      )}

      {/* ================= MAIN FILES / TEXT ================= */}
      {usesFiles && (
        <div className={styles.card}>
          <h3>Submitted work</h3>

          {mainFiles.length === 0 && !submission.textResponse && (
            <span className={styles.muted}>Nothing was submitted.</span>
          )}

          {renderFiles(mainFiles)}

          {submission.textResponse && (
            <p className={styles.answerBox}>{submission.textResponse}</p>
          )}
        </div>
      )}

      {/* ================= GROUP NOTES ================= */}
      {contributions.length > 0 && (
        <div className={styles.card}>
          <h3>Who did what (written by the group)</h3>

          {contributions.map((item) => (
            <div key={item.studentId}>
              <strong>{fullName(item.student)}</strong>
              {item.contributionPercent != null &&
                ` (${formatMarks(item.contributionPercent)}%)`}

              <p className={styles.answerBox} style={{ marginTop: 6 }}>
                {item.description}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ================= RESULTS ================= */}
      <div className={styles.card}>
        <h3>Final result{results.length > 1 ? "s (one per member)" : ""}</h3>

        {results.length === 0 && (
          <span className={styles.muted}>This submission has no result rows.</span>
        )}

        {results.map((result) => {
          const form = forms[result.studentId];

          return (
            <div key={result.id} className={styles.resultCard}>
              <div className={styles.qTop}>
                <strong>{fullName(result.student)}</strong>

                <span
                  className={`${styles.chip} ${
                    result.status === "graded" ? styles.chipOk : styles.chipWarn
                  }`}
                >
                  {result.status === "graded" ? "Graded" : "Not graded"}
                </span>

                {result.isReleased && (
                  <span className={`${styles.chip} ${styles.chipOk}`}>Released</span>
                )}
              </div>

              <dl className={styles.resultNumbers}>
                <div>
                  <dt>Auto marks</dt>
                  <dd>{formatMarks(result.autoMarks)}</dd>
                </div>

                <div>
                  <dt>Manual marks</dt>
                  <dd>{formatMarks(result.manualMarks)}</dd>
                </div>

                <div>
                  <dt>Late penalty</dt>
                  <dd>-{formatMarks(result.latePenaltyMarks)}</dd>
                </div>

                <div>
                  <dt>Final</dt>
                  <dd>
                    {formatMarks(result.finalMarks)} /{" "}
                    {formatMarks(result.totalMarks)}
                  </dd>
                </div>

                <div>
                  <dt>Percentage</dt>
                  <dd>
                    {result.percentage != null
                      ? `${formatMarks(result.percentage)}%`
                      : "—"}
                  </dd>
                </div>

                <div>
                  <dt>Passed</dt>
                  <dd>
                    {result.isPassed == null ? "—" : result.isPassed ? "Yes" : "No"}
                  </dd>
                </div>
              </dl>

              {!readOnly && form && (
                <>
                  {usesFiles && cap > 0 && (
                    <div className={styles.field}>
                      <label className={styles.label}>
                        Marks for the file / project work (0 to {formatMarks(cap)})
                      </label>

                      <input
                        className={`${styles.input} ${styles.marksInput}`}
                        type="number"
                        min="0"
                        max={cap}
                        step="0.01"
                        value={form.manualMarks}
                        onChange={(event) =>
                          setForm(result.studentId, {
                            manualMarks: event.target.value,
                          })
                        }
                      />
                    </div>
                  )}

                  <div className={styles.field}>
                    <label className={styles.label}>Feedback for the student</label>

                    <textarea
                      className={styles.textarea}
                      rows={2}
                      value={form.feedback}
                      onChange={(event) =>
                        setForm(result.studentId, { feedback: event.target.value })
                      }
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Grade (optional, e.g. A+)</label>

                    <input
                      className={`${styles.input} ${styles.marksInput}`}
                      maxLength={10}
                      value={form.grade}
                      onChange={(event) =>
                        setForm(result.studentId, { grade: event.target.value })
                      }
                    />
                  </div>
                </>
              )}

              {readOnly && (result.feedback || result.grade) && (
                <p className={styles.answerBox}>
                  {result.grade && <strong>Grade {result.grade}. </strong>}
                  {result.feedback}
                </p>
              )}
            </div>
          );
        })}

        {!readOnly && results.length > 0 && (
          <>
            <div className={styles.buttonRow}>
              <button
                type="button"
                className={styles.primary}
                onClick={handleFinalize}
                disabled={finalize.isPending}
              >
                {finalize.isPending ? "Finalizing..." : "Finalize result"}
              </button>
            </div>

            <span className={styles.muted}>
              Finalizing calculates the final marks. The student sees nothing
              until you release the result
              {assessment.resultReleaseMode === "auto"
                ? ", but this assessment is set to release automatically after grading"
                : " from the Results tab"}
              .
            </span>
          </>
        )}
      </div>

      <ConfirmModal
        open={confirmWithdraw}
        danger
        title="Withdraw released results?"
        message="The student can no longer see the marks or feedback until you release them again."
        confirmText="Withdraw"
        loading={withdraw.isPending}
        onConfirm={() => withdraw.mutate()}
        onCancel={() => setConfirmWithdraw(false)}
      />
    </div>
  );
}

// =====================================================
// PAGE
// =====================================================

function GradeSubmission() {
  const { id, submissionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const manager = isManager(user?.role);

  const { data, isPending, isError, error } = useSubmissionForGrading(
    manager ? id : null,
    manager ? submissionId : null
  );

  useEffect(() => {
    if (user && !manager) {
      navigate(`/dashboard/assessments/${id}`, { replace: true });
    }
  }, [user, manager, id, navigate]);

  if (!user || !manager || isPending) return <Loader />;

  if (isError || !data?.data) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.back}
          onClick={() =>
            navigate(`/dashboard/assessments/${id}/manage?tab=submissions`)
          }
        >
          ← Back to submissions
        </button>

        <div className={styles.errorBox}>
          {getErrorMessage(error, "The submission could not be loaded.")}
        </div>
      </div>
    );
  }

  return <GradeBody key={submissionId} data={data.data} assessmentId={id} />;
}

export default GradeSubmission;