import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import styles from "../components/SubmissionViews.module.css";

import { useAuth } from "../../auth/context/AuthContext";
import Loader from "../../../components/common/Loader";

import { useMyResults } from "../hooks/useAssessmentQueries";

import { TYPE_LABELS, isManager } from "../constants/assessmentConstants";

import {
  classSubjectLabel,
  formatDateTime,
  formatMarks,
  getErrorMessage,
} from "../utils/assessmentFormat";

const PAGE_SIZE = 10;

function MyResults() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const manager = isManager(user?.role);

  const [page, setPage] = useState(1);

  useEffect(() => {
    if (user && manager) {
      navigate("/dashboard/assessments", { replace: true });
    }
  }, [user, manager, navigate]);

  const { data, isPending, isError, error } = useMyResults({
    page,
    limit: PAGE_SIZE,
  });

  if (!user || manager || isPending) return <Loader />;

  const items = data?.data || [];
  const pagination = data?.pagination;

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
        <h1>My results</h1>

        <p>Results your teachers have released to you.</p>
      </div>

      {isError && (
        <div className={styles.errorBox}>{getErrorMessage(error)}</div>
      )}

      {!isError && items.length === 0 && (
        <div className={styles.empty}>No released results yet.</div>
      )}

      {items.length > 0 && (
        <div className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Assessment</th>
                  <th>Subject</th>
                  <th>Marks</th>
                  <th>%</th>
                  <th>Grade</th>
                  <th>Result</th>
                  <th>Released</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.assessment?.title}</strong>

                      <div className={styles.muted}>
                        {TYPE_LABELS[item.assessment?.type] ||
                          item.assessment?.type}
                      </div>
                    </td>

                    <td>{classSubjectLabel(item.assessment?.classSubject)}</td>

                    <td>
                      {formatMarks(item.finalMarks)} /{" "}
                      {formatMarks(item.totalMarks)}
                    </td>

                    <td>
                      {item.percentage != null
                        ? `${formatMarks(item.percentage)}%`
                        : "—"}
                    </td>

                    <td>{item.grade || "—"}</td>

                    <td>
                      {item.isPassed == null ? (
                        "—"
                      ) : (
                        <span
                          className={`${styles.chip} ${
                            item.isPassed ? styles.chipOk : styles.chipBad
                          }`}
                        >
                          {item.isPassed ? "Passed" : "Not passed"}
                        </span>
                      )}
                    </td>

                    <td>{formatDateTime(item.releasedAt)}</td>

                    <td>
                      <button
                        type="button"
                        className={styles.small}
                        onClick={() =>
                          navigate(
                            `/dashboard/assessments/${item.assessmentId}/submission/${item.submissionId}`
                          )
                        }
                      >
                        View
                      </button>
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
    </div>
  );
}

export default MyResults;