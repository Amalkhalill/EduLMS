import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";

import styles from "../components/SubmissionViews.module.css";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";
import StatusBadge from "../components/StatusBadge";

import {
  downloadSubmissionFile,
  getGroup,
  getMySubmission,
} from "../../../api/assessmentApi";

import { useAssessmentDetail } from "../hooks/useAssessmentQueries";

import {
  QUESTION_TYPE_LABELS,
  SUBMISSION_STATUS_LABELS,
  isManager,
} from "../constants/assessmentConstants";

import {
  formatBytes,
  formatDateTime,
  formatMarks,
  fullName,
  getErrorMessage,
} from "../utils/assessmentFormat";

function MySubmission() {
  const { id, submissionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const manager = isManager(user?.role);

  useEffect(() => {
    if (user && manager) {
      navigate(`/dashboard/assessments/${id}/manage`, { replace: true });
    }
  }, [user, manager, id, navigate]);

  const enabled = Boolean(user) && !manager;

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["assessments", "my-submission", id, submissionId || "latest"],
    queryFn: () => getMySubmission(id, submissionId || null),
    enabled,
    retry: false,
  });

  // Attempts ki list aur groupId student ke detail API se aate hain
  const { data: detailResponse } = useAssessmentDetail(enabled ? id : null);

  const detail = detailResponse?.data;
  const view = data?.data;

  const groupId = detail?.groupId;
  const hasNotes = (view?.contributions || []).length > 0;

  const { data: groupResponse } = useQuery({
    queryKey: ["assessments", "my-group", groupId],
    queryFn: () => getGroup(groupId),
    enabled: Boolean(groupId) && hasNotes,
    retry: false,
  });

  if (!enabled || isPending) return <Loader />;

  if (isError || !view) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.back}
          onClick={() => navigate(`/dashboard/assessments/${id}`)}
        >
          ← Back to assessment
        </button>

        <div className={styles.errorBox}>
          {getErrorMessage(error, "Your submission could not be loaded.")}
        </div>
      </div>
    );
  }

  const { assessment, submission, questions, answers, files, result } = view;

  const answerByQuestion = new Map(
    answers.map((answer) => [String(answer.questionId), answer])
  );

  const memberName = new Map(
    (groupResponse?.data?.members || []).map((member) => [
      String(member.studentId),
      fullName(member.student),
    ])
  );

  const attempts = (detail?.submissions || []).filter(
    (item) => item.status !== "in_progress"
  );

  const mainFiles = files.filter((file) => !file.questionId);

  const handleDownload = async (file) => {
    try {
      await downloadSubmissionFile(file.id, file.originalName);
    } catch (downloadError) {
      toast.error(getErrorMessage(downloadError, "Download failed."));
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

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.back}
        onClick={() => navigate(`/dashboard/assessments/${id}`)}
      >
        ← Back to assessment
      </button>

      <div className={styles.header}>
        <h1>{assessment.title}</h1>

        <p>
          Attempt {submission.attemptNumber} ·{" "}
          {SUBMISSION_STATUS_LABELS[submission.status] || submission.status} ·
          Submitted {formatDateTime(submission.submittedAt)}
        </p>
      </div>

      {attempts.length > 1 && (
        <div className={styles.filters}>
          <select
            className={styles.select}
            value={submission.id}
            onChange={(event) =>
              navigate(`/dashboard/assessments/${id}/submission/${event.target.value}`)
            }
          >
            {attempts.map((item) => (
              <option key={item.id} value={item.id}>
                Attempt {item.attemptNumber} (
                {SUBMISSION_STATUS_LABELS[item.status] || item.status})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={styles.flags}>
        {submission.isLate && <span className={`${styles.chip} ${styles.chipWarn}`}>Late</span>}
        {submission.autoSubmitted && (
          <span className={`${styles.chip} ${styles.chipWarn}`}>
            Submitted automatically (time over)
          </span>
        )}
      </div>

      {/* ================= RESULT ================= */}
      {view.resultReleased && result ? (
        <div className={styles.okBox}>
          <strong>
            Result: {formatMarks(result.finalMarks)} /{" "}
            {formatMarks(result.totalMarks)}
          </strong>

          {result.percentage != null &&
            ` (${formatMarks(result.percentage)}%)`}
          {result.grade && ` · Grade ${result.grade}`}
          {result.isPassed != null &&
            (result.isPassed ? " · Passed" : " · Not passed")}

          {result.feedback && (
            <p style={{ margin: "8px 0 0" }}>
              <strong>Teacher feedback:</strong> {result.feedback}
            </p>
          )}
        </div>
      ) : (
        <div className={styles.info}>
          Your result has not been released yet. It appears here once your
          teacher releases it.
        </div>
      )}

      {/* ================= QUESTIONS ================= */}
      {questions.map((question, index) => {
        const answer = answerByQuestion.get(String(question.id));
        const picked = answer?.selectedOptionIds || [];
        const hasText = Boolean(answer?.answerText?.trim());
        const questionFiles = files.filter(
          (file) => String(file.questionId) === String(question.id)
        );

        const answered =
          picked.length > 0 || hasText || questionFiles.length > 0;

        return (
          <div key={question.id} className={styles.question}>
            <div className={styles.qTop}>
              <span className={styles.number}>{index + 1}</span>

              <span className={styles.chip}>
                {QUESTION_TYPE_LABELS[question.type] || question.type}
              </span>

              <span className={styles.spacer} />

              {view.resultReleased && (
                <span className={styles.chip}>
                  {formatMarks(answer?.marksAwarded ?? 0)} /{" "}
                  {formatMarks(question.marks)}
                </span>
              )}
            </div>

            <p className={styles.qText}>{question.questionText}</p>

            {(question.options || []).length > 0 && (
              <ul className={styles.options}>
                {question.options.map((option) => {
                  const isPicked = picked.includes(option.id);
                  const knowsAnswer = option.isCorrect !== undefined;

                  return (
                    <li
                      key={option.id}
                      className={`${styles.option} ${
                        isPicked ? styles.optionPicked : ""
                      } ${knowsAnswer && option.isCorrect ? styles.optionCorrect : ""}`}
                    >
                      {isPicked ? "●" : "○"} {option.optionText}
                      {isPicked && <span className={styles.muted}>(your answer)</span>}
                      {knowsAnswer && option.isCorrect && (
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
              (questionFiles.length > 0
                ? renderFiles(questionFiles)
                : <span className={styles.muted}>No file uploaded</span>)}

            {!answered && question.type !== "file_upload" &&
              (question.options || []).length > 0 && (
                <span className={styles.muted}>Not answered</span>
              )}

            {question.explanation && (
              <p className={styles.explanation}>
                <strong>Explanation:</strong> {question.explanation}
              </p>
            )}

            {view.resultReleased && answer?.feedback && (
              <p className={styles.feedback}>
                <strong>Teacher feedback:</strong> {answer.feedback}
              </p>
            )}
          </div>
        );
      })}

      {/* ================= MAIN FILES ================= */}
      {(mainFiles.length > 0 || view.textResponse) && (
        <div className={styles.card}>
          <h3>Your work</h3>

          {renderFiles(mainFiles)}

          {view.textResponse && (
            <p className={styles.answerBox}>{view.textResponse}</p>
          )}
        </div>
      )}

      {/* ================= GROUP NOTES ================= */}
      {hasNotes && (
        <div className={styles.card}>
          <h3>Who did what</h3>

          {view.contributions.map((item) => (
            <div key={item.studentId}>
              <strong>{memberName.get(String(item.studentId)) || "Member"}</strong>
              {item.contributionPercent != null &&
                ` (${formatMarks(item.contributionPercent)}%)`}

              <p className={styles.answerBox} style={{ marginTop: 6 }}>
                {item.description}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className={styles.flags}>
        <StatusBadge value={submission.gradingStatus} kind="grading" />
      </div>
    </div>
  );
}

export default MySubmission;