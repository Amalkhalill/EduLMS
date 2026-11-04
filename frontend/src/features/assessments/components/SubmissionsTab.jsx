import { useState } from "react";
import { useNavigate } from "react-router-dom";

import styles from "./SubmissionViews.module.css";

import Loader from "../../../components/common/Loader";
import StatusBadge from "./StatusBadge";

import {
  useGradingOverview,
  useSubmissionList,
} from "../hooks/useAssessmentQueries";

import {
  GRADING_STATUS_LABELS,
  SUBMISSION_STATUS_LABELS,
} from "../constants/assessmentConstants";

import {
  formatDateTime,
  formatMarks,
  fullName,
  getErrorMessage,
} from "../utils/assessmentFormat";

const PAGE_SIZE = 10;

function SubmissionsTab({ assessment }) {
  const navigate = useNavigate();

  const [status, setStatus] = useState("submitted");
  const [gradingStatus, setGradingStatus] = useState("");
  const [page, setPage] = useState(1);

  const overviewQuery = useGradingOverview(assessment.id);

  const params = { page, limit: PAGE_SIZE, status };

  if (gradingStatus) params.gradingStatus = gradingStatus;

  const listQuery = useSubmissionList(assessment.id, params);

  const overview = overviewQuery.data?.data;
  const items = listQuery.data?.data || [];
  const pagination = listQuery.data?.pagination;

  const isGroup = assessment.audienceType === "groups";

  const openGrade = (row) =>
    navigate(`/dashboard/assessments/${assessment.id}/submissions/${row.id}/grade`);

  const changeStatus = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  const changeGrading = (event) => {
    setGradingStatus(event.target.value);
    setPage(1);
  };

  const missingStudents = overview?.notSubmittedStudents || [];
  const missingGroups = overview?.notSubmittedGroups || [];

  const resultText = (row) => {
    const results = row.results || [];

    if (results.length === 0) return "—";

    if (results.length === 1) {
      const result = results[0];

      if (result.status !== "graded") return "Not graded";

      return `${formatMarks(result.finalMarks)} / ${formatMarks(result.totalMarks)}${
        result.isReleased ? " · released" : ""
      }`;
    }

    const graded = results.filter((item) => item.status === "graded").length;

    return `${graded} of ${results.length} graded`;
  };

  return (
    <>
      {/* ================= OVERVIEW ================= */}
      {overviewQuery.isPending ? (
        <Loader />
      ) : overview ? (
        <div className={styles.stats}>
          <div className={styles.stat}>
            <strong>{overview.expected}</strong>
            <span>Expected {isGroup ? "groups" : "students"}</span>
          </div>

          <div className={styles.stat}>
            <strong>{overview.submitted}</strong>
            <span>Submitted</span>
          </div>

          <div className={styles.stat}>
            <strong>{overview.inProgress}</strong>
            <span>In progress</span>
          </div>

          <div className={styles.stat}>
            <strong>{overview.waitingForGrading}</strong>
            <span>Waiting for grading</span>
          </div>

          <div className={styles.stat}>
            <strong>{overview.partiallyGraded}</strong>
            <span>Partially graded</span>
          </div>

          <div className={styles.stat}>
            <strong>{overview.graded}</strong>
            <span>Graded</span>
          </div>

          <div className={styles.stat}>
            <strong>{overview.late}</strong>
            <span>Late</span>
          </div>

          <div className={styles.stat}>
            <strong>{overview.autoSubmitted}</strong>
            <span>Auto-submitted</span>
          </div>
        </div>
      ) : (
        <div className={styles.errorBox}>
          {getErrorMessage(overviewQuery.error)}
        </div>
      )}

      {(missingStudents.length > 0 || missingGroups.length > 0) && (
        <div className={`${styles.card} ${styles.details}`}>
          <details>
            <summary>
              Not submitted yet (
              {isGroup ? missingGroups.length : missingStudents.length})
            </summary>

            <ul>
              {isGroup
                ? missingGroups.map((group) => (
                    <li key={group.id}>{group.name}</li>
                  ))
                : missingStudents.map((student) => (
                    <li key={student.id}>
                      {fullName(student)}{" "}
                      <span className={styles.muted}>{student.email}</span>
                    </li>
                  ))}
            </ul>
          </details>
        </div>
      )}

      {/* ================= FILTERS ================= */}
      <div className={styles.filters}>
        <select className={styles.select} value={status} onChange={changeStatus}>
          <option value="submitted">Current submissions</option>
          <option value="in_progress">Working right now</option>
          <option value="superseded">Old attempts</option>
        </select>

        {status === "submitted" && (
          <select
            className={styles.select}
            value={gradingStatus}
            onChange={changeGrading}
          >
            <option value="">All grading states</option>

            {Object.entries(GRADING_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      {listQuery.isError && (
        <div className={styles.errorBox}>{getErrorMessage(listQuery.error)}</div>
      )}

      {listQuery.isPending ? (
        <Loader />
      ) : items.length === 0 ? (
        <div className={styles.empty}>No submissions found for this filter.</div>
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>{isGroup ? "Group" : "Student"}</th>
                  <th>Attempt</th>
                  <th>Submitted</th>
                  <th>Grading</th>
                  <th>Result</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      {row.group ? (
                        <>
                          <strong>{row.group.name}</strong>
                          <div className={styles.muted}>
                            {(row.results || []).length} member(s)
                          </div>
                        </>
                      ) : (
                        <>
                          <strong>{fullName(row.student)}</strong>
                          <div className={styles.muted}>{row.student?.email}</div>
                        </>
                      )}
                    </td>

                    <td>
                      {row.attemptNumber}
                      <div className={styles.flags}>
                        {row.isLate && (
                          <span className={`${styles.chip} ${styles.chipWarn}`}>
                            Late
                          </span>
                        )}

                        {row.autoSubmitted && (
                          <span className={`${styles.chip} ${styles.chipWarn}`}>
                            Auto
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      {row.submittedAt
                        ? formatDateTime(row.submittedAt)
                        : SUBMISSION_STATUS_LABELS[row.status] || row.status}
                    </td>

                    <td>
                      {row.status === "submitted" ? (
                        <StatusBadge value={row.gradingStatus} kind="grading" />
                      ) : (
                        "—"
                      )}
                    </td>

                    <td>{resultText(row)}</td>

                    <td>
                      {row.status !== "in_progress" && (
                        <button
                          type="button"
                          className={styles.small}
                          onClick={() => openGrade(row)}
                        >
                          {row.status === "submitted" ? "Grade" : "View"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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
    </>
  );
}

export default SubmissionsTab;