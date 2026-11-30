import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import styles from "./ManageTabs.module.css";

import ConfirmModal from "./ConfirmModal";
import StatusBadge from "./StatusBadge";

import {
  archiveAssessment,
  closeAssessment,
  deleteAssessment,
  publishAssessment,
  restoreAssessment,
  unscheduleAssessment,
} from "../../../api/assessmentApi";

import { useAssessmentAction } from "../hooks/useAssessmentQueries";

import { MODES_WITH_QUESTIONS } from "../constants/assessmentConstants";

import { formatDateTime, fromInputDateTime, getErrorCode } from "../utils/assessmentFormat";

const CONFIRM_TEXT = {
  close: {
    title: "Close this assessment?",
    message:
      "Students are told it is closed, nobody can start or submit anymore, and attempts still running are submitted automatically.",
    confirmText: "Close assessment",
    danger: true,
  },
  archive: {
    title: "Archive this assessment?",
    message:
      "It is hidden from normal lists. You can restore it later. Student work and results are kept.",
    confirmText: "Archive",
    danger: false,
  },
  remove: {
    title: "Delete this draft?",
    message:
      "The draft, its questions and its files are deleted. This cannot be undone.",
    confirmText: "Delete draft",
    danger: true,
  },
};

function PublishPanel({ assessment }) {
  const navigate = useNavigate();

  const { id, status } = assessment;

  const [scheduleAt, setScheduleAt] = useState("");
  const [confirm, setConfirm] = useState(null); // "close" | "archive" | "remove"

  const publishNow = useAssessmentAction(() => publishAssessment(id, {}));

  const schedule = useAssessmentAction(
    (iso) => publishAssessment(id, { publishAt: iso }),
    { onSuccess: () => setScheduleAt("") }
  );
  const publishError = publishNow.error || schedule.error;
  const noStudents = getErrorCode(publishError) === "NO_STUDENTS";

  const unschedule = useAssessmentAction(() => unscheduleAssessment(id));
  const close = useAssessmentAction(() => closeAssessment(id));
  const archive = useAssessmentAction(() => archiveAssessment(id));
  const restore = useAssessmentAction(() => restoreAssessment(id));

  const remove = useAssessmentAction(() => deleteAssessment(id), {
    onSuccess: () => navigate("/dashboard/assessments"),
  });

  const handleSchedule = () => {
    const iso = fromInputDateTime(scheduleAt);

    if (!iso) {
      toast.error("Choose the date and time first.");
      return;
    }

    if (new Date(iso).getTime() <= Date.now()) {
      toast.error("The publish time must be in the future.");
      return;
    }

    schedule.mutate(iso);
  };

  const runConfirmed = () => {
    const actions = { close, archive, remove };
    const action = actions[confirm];

    action.mutate(undefined, { onSettled: () => setConfirm(null) });
  };

  const confirmBusy =
    (confirm === "close" && close.isPending) ||
    (confirm === "archive" && archive.isPending) ||
    (confirm === "remove" && remove.isPending);

  // ---------- readiness checklist (hint only) ----------
  const checks = [];

  if (MODES_WITH_QUESTIONS.includes(assessment.submissionMode)) {
    checks.push({
      ok: (assessment.questions?.length || 0) > 0,
      text: "At least one question is added",
    });
  }

  checks.push(
    { ok: Number(assessment.totalMarks) > 0, text: "Total marks are above 0" },
    { ok: Boolean(assessment.dueAt), text: "Due date is set" }
  );

  if (assessment.allowLateSubmission) {
    checks.push({
      ok: Boolean(assessment.closeAt),
      text: "Close date is set (late submission is allowed)",
    });
  }

  if (assessment.audienceType !== "class_subject") {
    checks.push({
      ok: (assessment.targets?.length || 0) > 0,
      text: "Students or groups are selected",
    });
  }

  const canDelete = status === "draft" && !assessment.publishedAt;
  const showPublish = status === "draft" || status === "scheduled";

  return (
    <>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h3 className={styles.title}>Status</h3>

          <StatusBadge value={assessment.effectiveStatus || status} />
        </div>

        {status === "scheduled" && (
          <div className={styles.info}>
            Scheduled to publish on {formatDateTime(assessment.publishAt)}.
            Students cannot see it before then.
          </div>
        )}

        {status === "published" && (
          <div className={styles.info}>
            Published
            {assessment.publishedAt
              ? ` on ${formatDateTime(assessment.publishedAt)}`
              : ""}
            . It closes by itself after its deadline.
          </div>
        )}

        {status === "closed" && (
          <div className={styles.info}>
            Closed. Open the Submissions and Results tabs to grade and release
            results.
          </div>
        )}

        {status === "archived" && (
          <div className={styles.info}>
            Archived. Restore it to work with it again.
          </div>
        )}
      </div>

      {showPublish && (
        <div className={styles.card}>
          <h3 className={styles.title}>Before you publish</h3>

          <ul className={styles.checklist}>
            {checks.map((check) => (
              <li key={check.text} className={check.ok ? styles.ok : styles.bad}>
                {check.ok ? "✓" : "!"} {check.text}
              </li>
            ))}
          </ul>

          <span className={styles.muted}>
            This is only a hint. The server checks everything again and tells
            you what is missing.
          </span>

          <div className={styles.divider} />

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primary}
              onClick={() => publishNow.mutate()}
              disabled={publishNow.isPending}
            >
              {publishNow.isPending ? "Publishing..." : "Publish now"}
            </button>

          </div>
          {noStudents && (
            <div className={styles.notice}>
              Nobody is enrolled in this class and subject yet, so there is no audience
              for this assessment. You can choose a different class or subject in the
              Details tab, or enroll students first and then try again.

              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => navigate(`/dashboard/assessments/${id}/manage?tab=details`)}
                >
                  Change class / subject
                </button>
              </div>
            </div>
          )}


          <div className={styles.divider} />

          <div className={styles.field}>
            <label className={styles.label}>
              {status === "scheduled" ? "Change publish time" : "Or schedule it"}
            </label>

            <div className={styles.pickBar}>
              <input
                className={styles.input}
                style={{ maxWidth: 260 }}
                type="datetime-local"
                value={scheduleAt}
                onChange={(event) => setScheduleAt(event.target.value)}
              />

              <button
                type="button"
                className={styles.secondary}
                onClick={handleSchedule}
                disabled={schedule.isPending}
              >
                {schedule.isPending ? "Scheduling..." : "Schedule"}
              </button>
            </div>

            <span className={styles.muted}>
              If you set a start time, it cannot be earlier than the publish
              time.
            </span>
          </div>

          {status === "scheduled" && (
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => unschedule.mutate()}
                disabled={unschedule.isPending}
              >
                Move back to draft
              </button>
            </div>
          )}
        </div>
      )}

      {/* ---------- other actions ---------- */}
      <div className={styles.card}>
        <h3 className={styles.title}>Other actions</h3>

        <div className={styles.actions} style={{ justifyContent: "flex-start" }}>
          {status === "published" && (
            <button
              type="button"
              className={styles.danger}
              onClick={() => setConfirm("close")}
            >
              Close assessment
            </button>
          )}

          {(status === "draft" || status === "closed") && (
            <button
              type="button"
              className={styles.secondary}
              onClick={() => setConfirm("archive")}
            >
              Archive
            </button>
          )}

          {status === "archived" && (
            <button
              type="button"
              className={styles.primary}
              onClick={() => restore.mutate()}
              disabled={restore.isPending}
            >
              {restore.isPending ? "Restoring..." : "Restore"}
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              className={styles.danger}
              onClick={() => setConfirm("remove")}
            >
              Delete draft
            </button>
          )}
        </div>

        {status === "scheduled" && (
          <span className={styles.muted}>
            To close or archive a scheduled assessment, first move it back to
            draft.
          </span>
        )}

        {status === "draft" && assessment.publishedAt && (
          <span className={styles.muted}>
            This assessment was published before, so it cannot be deleted. You
            can archive it instead.
          </span>
        )}
      </div>

      <ConfirmModal
        open={Boolean(confirm)}
        title={confirm ? CONFIRM_TEXT[confirm].title : ""}
        message={confirm ? CONFIRM_TEXT[confirm].message : ""}
        confirmText={confirm ? CONFIRM_TEXT[confirm].confirmText : "Confirm"}
        danger={confirm ? CONFIRM_TEXT[confirm].danger : false}
        loading={confirmBusy}
        onConfirm={runConfirmed}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}

export default PublishPanel;