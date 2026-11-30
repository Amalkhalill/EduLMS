import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import styles from "./AssessmentDetail.module.css";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";
import ConfirmModal from "../components/ConfirmModal";
import StatusBadge from "../components/StatusBadge";

import { downloadAttachment } from "../../../api/assessmentApi";
import { useAssessmentDetail } from "../hooks/useAssessmentQueries";

import {
  ATTACHMENT_KINDS,
  RETAKE_TYPES,
  SUBMISSION_MODES,
  TYPE_LABELS,
  isManager,
} from "../constants/assessmentConstants";

import {
  classSubjectLabel,
  formatBytes,
  formatDateTime,
  formatMarks,
  getErrorMessage,
} from "../utils/assessmentFormat";

const KIND_LABELS = Object.fromEntries(
  ATTACHMENT_KINDS.map((item) => [item.value, item.label])
);

const MODE_LABELS = Object.fromEntries(
  SUBMISSION_MODES.map((item) => [item.value, item.label])
);

function AssessmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const manager = isManager(user?.role);

  const { data, isPending, isError, error } = useAssessmentDetail(id);

  const [confirmStart, setConfirmStart] = useState(false);

  // Teacher / admin galti se student URL khole to manage page par bhej do
  useEffect(() => {
    if (user && manager) {
      navigate(`/dashboard/assessments/${id}/manage`, { replace: true });
    }
  }, [user, manager, id, navigate]);

  if (!user || manager || isPending) return <Loader />;

  if (isError || !data?.data) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.back}
          onClick={() => navigate("/dashboard/assessments")}
        >
          ← Back to assessments
        </button>

        <div className={styles.errorBox}>
          {getErrorMessage(error, "Assessment could not be loaded.")}
        </div>
      </div>
    );
  }

  const a = data.data;

  const submissions = a.submissions || [];
  const running = submissions.find((item) => item.status === "in_progress");
  const latestSubmitted = [...submissions]
    .filter((item) => item.status === "submitted")
    .sort((x, y) => y.attemptNumber - x.attemptNumber)[0];

  const results = a.results || [];
  const latestResult = results[0];

  const isRetake = RETAKE_TYPES.includes(a.type);
  const canWork = a.windowState === "open" || a.windowState === "late";
  const attemptsLeft = Number(a.maxAttempts) - Number(a.attemptsUsed || 0);

  const canStartNew =
    !running &&
    canWork &&
    (Number(a.attemptsUsed || 0) === 0 ||
      (attemptsLeft > 0 && (isRetake || a.allowResubmission)));

  const startLabel = running
    ? "Continue attempt"
    : Number(a.attemptsUsed || 0) === 0
      ? "Start"
      : isRetake
        ? "Start another attempt"
        : "Submit again";

  const goToAttempt = () => navigate(`/dashboard/assessments/${id}/attempt`);

  const handleStartClick = () => {
    if (!running && (a.durationMinutes || a.dashboardLockEnabled)) {
      setConfirmStart(true);
      return;
    }

    goToAttempt();
  };

  const handleDownload = async (file) => {
    try {
      await downloadAttachment(file.id, file.originalName);
    } catch (downloadError) {
      toast.error(getErrorMessage(downloadError, "Download failed."));
    }
  };

  const facts = [
    ["Class / subject", classSubjectLabel(a.classSubject)],
    ["Submission", MODE_LABELS[a.submissionMode] || a.submissionMode],
    ["Total marks", formatMarks(a.totalMarks)],
    ["Passing marks", formatMarks(a.passingMarks)],
    [
      "Time limit",
      a.durationMinutes ? `${a.durationMinutes} minutes` : "No time limit",
    ],
    [
      "Attempts",
      `${a.attemptsUsed || 0} used of ${a.maxAttempts}${!isRetake && !a.allowResubmission ? " (no resubmission)" : ""
      }`,
    ],
    ["Starts", a.startAt ? formatDateTime(a.startAt) : "Anytime"],
    ["Due", formatDateTime(a.dueAt)],
  ];

  if (a.allowLateSubmission) {
    facts.push(
      ["Closes (hard stop)", formatDateTime(a.closeAt)],
      ["Late penalty", `${formatMarks(a.latePenaltyPercent)}%`]
    );
  }

  if (a.weightage != null) {
    facts.push(["Weightage", `${formatMarks(a.weightage)}%`]);
  }

  if (a.isGroupSubmission) {
    facts.push([
      "Group work",
      `${a.groupMinSize || "any"} to ${a.groupMaxSize || "any"} members`,
    ]);
  }

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.back}
        onClick={() => navigate("/dashboard/assessments")}
      >
        ← Back to assessments
      </button>

      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1>{a.title}</h1>

          <StatusBadge value={a.windowState} kind="window" />
        </div>

        <span className={styles.chip}>{TYPE_LABELS[a.type] || a.type}</span>

        {a.description && <p className={styles.description}>{a.description}</p>}
      </div>

      {/* ================= STATUS / ACTION ================= */}
      <div className={styles.card}>
        {a.windowState === "late" && (
          <div className={styles.warn}>
            The due date has passed. You can still submit until the close date,
            but a penalty of {formatMarks(a.latePenaltyPercent)}% may apply.
          </div>
        )}

        {a.windowState === "not_started" && (
          <div className={styles.warn}>
            This has not started yet. You can start from{" "}
            {formatDateTime(a.startAt)}.
          </div>
        )}

        {a.windowState === "closed" && (
          <div className={styles.warn}>This assessment is closed.</div>
        )}

        {running && (
          <div className={styles.info}>
            You have an attempt in progress (attempt {running.attemptNumber}).
          </div>
        )}

        {!canStartNew && !running && canWork && Number(a.attemptsUsed) > 0 && (
          <div className={styles.info}>
            {attemptsLeft <= 0
              ? "You have used all your attempts."
              : "Resubmission is not allowed for this assessment."}
          </div>
        )}

        <div className={styles.buttonRow}>
          {(canStartNew || running) && (
            <button
              type="button"
              className={styles.primary}
              onClick={handleStartClick}
            >
              {startLabel}
            </button>
          )}

          {latestSubmitted && (
            <button
              type="button"
              className={styles.secondary}
              onClick={() => navigate(`/dashboard/assessments/${id}/submission`)}
            >
              View my submission
            </button>
          )}
        </div>

        {latestResult && (
          <div className={styles.result}>
            <strong>Result:</strong> {formatMarks(latestResult.finalMarks)} /{" "}
            {formatMarks(latestResult.totalMarks)}
            {latestResult.percentage != null &&
              ` (${formatMarks(latestResult.percentage)}%)`}
            {latestResult.grade && ` · Grade ${latestResult.grade}`}
            {latestResult.isPassed != null &&
              (latestResult.isPassed ? " · Passed" : " · Not passed")}
          </div>
        )}

        {latestSubmitted && !latestResult && (
          <span className={styles.muted}>
            Submitted. Your result will appear here once your teacher releases
            it.
          </span>
        )}
      </div>

      {/* ================= FACTS ================= */}
      <div className={styles.card}>
        <h3>Details</h3>

        <dl className={styles.facts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {a.instructions && (
        <div className={styles.card}>
          <h3>Instructions</h3>

          <p className={styles.pre}>{a.instructions}</p>
        </div>
      )}

      {(a.attachments || []).length > 0 && (
        <div className={styles.card}>
          <h3>Files from your teacher</h3>

          <ul className={styles.fileList}>
            {a.attachments.map((file) => (
              <li key={file.id} className={styles.fileRow}>
                <span className={styles.fileName}>{file.originalName}</span>

                <span className={styles.chip}>
                  {KIND_LABELS[file.kind] || file.kind}
                </span>

                <span className={styles.muted}>
                  {formatBytes(file.sizeBytes)}
                </span>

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
        </div>
      )}

      <ConfirmModal
        open={confirmStart}
        title="Start now?"
        message={[
          a.durationMinutes
            ? `This assessment has a time limit of ${a.durationMinutes} minutes. The timer starts as soon as you continue and keeps running even if you close the page.`
            : "",
          a.dashboardLockEnabled
            ? "While you work on it, the rest of the dashboard is locked until you submit or your time ends."
            : "",
        ].filter(Boolean).join(" ")}
        confirmText="Start"
        onConfirm={goToAttempt}
        onCancel={() => setConfirmStart(false)}
      />
    </div>
  );
}

export default AssessmentDetail;