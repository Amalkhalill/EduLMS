import { useState } from "react";

import styles from "./SubmissionViews.module.css";

import Loader from "../../../components/common/Loader";
import ConfirmModal from "./ConfirmModal";

import { releaseResults, withdrawResults } from "../../../api/assessmentApi";

import {
  useAssessmentAction,
  useAssessmentResults,
} from "../hooks/useAssessmentQueries";

import {
  formatMarks,
  fullName,
  getErrorMessage,
} from "../utils/assessmentFormat";

const PAGE_SIZE = 20;

function ResultsTab({ assessment }) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]); // studentIds
  const [confirm, setConfirm] = useState(null); // "withdraw-all" | "withdraw-selected"

  const query = useAssessmentResults(assessment.id, {
    page,
    limit: PAGE_SIZE,
  });

  const body = query.data?.data;
  const stats = body?.statistics;
  const rows = body?.results || [];
  const pagination = query.data?.pagination;

  const clearSelection = () => setSelected([]);

  const release = useAssessmentAction((payload) =>
    releaseResults(assessment.id, payload)
  );

  const withdraw = useAssessmentAction(
    (payload) => withdrawResults(assessment.id, payload),
    {
      onSuccess: () => {
        setConfirm(null);
        clearSelection();
      },
    }
  );

  const toggle = (studentId) =>
    setSelected((previous) =>
      previous.includes(studentId)
        ? previous.filter((id) => id !== studentId)
        : [...previous, studentId]
    );

  const selectPageGradedUnreleased = () => {
    const ids = rows
      .filter((row) => row.status === "graded" && !row.isReleased)
      .map((row) => row.studentId);

    setSelected((previous) => [...new Set([...previous, ...ids])]);
  };

  const handleWithdraw = () => {
    const payload =
      confirm === "withdraw-selected" ? { studentIds: selected } : {};

    withdraw.mutate(payload, { onError: () => setConfirm(null) });
  };

  if (query.isPending) return <Loader />;

  if (query.isError) {
    return (
      <div className={styles.errorBox}>{getErrorMessage(query.error)}</div>
    );
  }

  return (
    <>
      {assessment.resultReleaseMode === "auto" && (
        <div className={styles.info}>
          This assessment releases results automatically after grading. You can
          still withdraw a result here.
        </div>
      )}

      {/* ================= STATISTICS ================= */}
      {stats && (
        <div className={styles.stats}>
          <div className={styles.stat}>
            <strong>{stats.totalResults}</strong>
            <span>Results</span>
          </div>

          <div className={styles.stat}>
            <strong>{stats.graded}</strong>
            <span>Graded</span>
          </div>

          <div className={styles.stat}>
            <strong>{stats.pending}</strong>
            <span>Not graded</span>
          </div>

          <div className={styles.stat}>
            <strong>{stats.released}</strong>
            <span>Released</span>
          </div>

          <div className={styles.stat}>
            <strong>{formatMarks(stats.average)}</strong>
            <span>Average</span>
          </div>

          <div className={styles.stat}>
            <strong>{formatMarks(stats.highest)}</strong>
            <span>Highest</span>
          </div>

          <div className={styles.stat}>
            <strong>{formatMarks(stats.lowest)}</strong>
            <span>Lowest</span>
          </div>

          <div className={styles.stat}>
            <strong>
              {stats.passRate != null ? `${formatMarks(stats.passRate)}%` : "—"}
            </strong>
            <span>
              Pass rate ({stats.passed} passed, {stats.failed} failed)
            </span>
          </div>
        </div>
      )}

      {/* ================= ACTIONS ================= */}
      <div className={styles.card}>
        <h3>Release to students</h3>

        <p className={styles.muted}>
          Students see marks and feedback only after you release their result.
          Only graded results can be released. Grade submissions in the
          Submissions tab first.
        </p>

        <div className={styles.buttonRow}>
          <button
            type="button"
            className={styles.primary}
            onClick={() => release.mutate({})}
            disabled={release.isPending}
          >
            {release.isPending ? "Releasing..." : "Release all graded results"}
          </button>

          <button
            type="button"
            className={styles.secondary}
            onClick={() => release.mutate({ studentIds: selected }, {
              onSuccess: clearSelection,
            })}
            disabled={release.isPending || selected.length === 0}
          >
            Release selected ({selected.length})
          </button>

          <button
            type="button"
            className={styles.danger}
            onClick={() => setConfirm("withdraw-selected")}
            disabled={withdraw.isPending || selected.length === 0}
          >
            Withdraw selected
          </button>

          <button
            type="button"
            className={styles.danger}
            onClick={() => setConfirm("withdraw-all")}
            disabled={withdraw.isPending}
          >
            Withdraw all released
          </button>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      {rows.length === 0 ? (
        <div className={styles.empty}>
          There are no results yet. Results appear when students submit.
        </div>
      ) : (
        <>
          <div className={styles.buttonRow}>
            <button
              type="button"
              className={styles.small}
              onClick={selectPageGradedUnreleased}
            >
              Select graded and not released (this page)
            </button>

            <button
              type="button"
              className={styles.small}
              onClick={clearSelection}
              disabled={selected.length === 0}
            >
              Clear selection
            </button>
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th />
                    <th>Student</th>
                    <th>Marks</th>
                    <th>%</th>
                    <th>Passed</th>
                    <th>Grade</th>
                    <th>Status</th>
                    <th>Released</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.includes(row.studentId)}
                          onChange={() => toggle(row.studentId)}
                          aria-label={`Select ${fullName(row.student)}`}
                        />
                      </td>

                      <td>
                        <strong>{fullName(row.student)}</strong>

                        <div className={styles.flags}>
                          {row.isLate && (
                            <span
                              className={`${styles.chip} ${styles.chipWarn}`}
                            >
                              Late
                            </span>
                          )}

                          {row.autoSubmitted && (
                            <span
                              className={`${styles.chip} ${styles.chipWarn}`}
                            >
                              Auto
                            </span>
                          )}

                          {row.groupId && (
                            <span className={styles.chip}>Group</span>
                          )}
                        </div>
                      </td>

                      <td>
                        {row.status === "graded"
                          ? `${formatMarks(row.finalMarks)} / ${formatMarks(
                              row.totalMarks
                            )}`
                          : "—"}
                      </td>

                      <td>
                        {row.status === "graded" && row.percentage != null
                          ? `${formatMarks(row.percentage)}%`
                          : "—"}
                      </td>

                      <td>
                        {row.isPassed == null ? "—" : row.isPassed ? "Yes" : "No"}
                      </td>

                      <td>{row.grade || "—"}</td>

                      <td>
                        <span
                          className={`${styles.chip} ${
                            row.status === "graded"
                              ? styles.chipOk
                              : styles.chipWarn
                          }`}
                        >
                          {row.status === "graded" ? "Graded" : "Not graded"}
                        </span>
                      </td>

                      <td>
                        {row.isReleased ? (
                          <span className={`${styles.chip} ${styles.chipOk}`}>
                            Released
                          </span>
                        ) : (
                          <span className={styles.muted}>No</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className={styles.pagination}>
          <span className={styles.muted}>
            Page {pagination.page} of {pagination.totalPages} (
            {pagination.total} total)
          </span>

          <div>
            <button
              type="button"
              className={styles.small}
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>

            <button
              type="button"
              className={styles.small}
              disabled={page >= pagination.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirm)}
        danger
        title="Withdraw results?"
        message={
          confirm === "withdraw-selected"
            ? `${selected.length} selected result(s) are hidden from the students again.`
            : "All released results are hidden from the students again."
        }
        confirmText="Withdraw"
        loading={withdraw.isPending}
        onConfirm={handleWithdraw}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}

export default ResultsTab;