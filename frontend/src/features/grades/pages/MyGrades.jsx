import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getMyGrades } from "../../../api/gradeApi";
import GradeBadge from "../components/GradeBadge";
import Loader from "../../../components/common/Loader";

import styles from "./Grades.module.css";

const methodText = (item) =>
  item.method === "weighted"
    ? `Weighted by assessment weightage. Covers ${item.gradedWeight}% of the subject so far.`
    : "Average of your released results (no weightage set by your teacher).";

function MyGrades() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(null);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["grades", "my"],
    queryFn: getMyGrades,
  });

  if (isPending) return <Loader />;

  if (isError) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>
          {error.response?.data?.message || "Failed to load your grades."}
          <div>
            <button type="button" className={styles.button} onClick={() => refetch()}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const subjects = data?.data || [];
  const graded = subjects.filter((item) => item.percentage !== null);

  const overall = graded.length
    ? Math.round(
        (graded.reduce((sum, item) => sum + item.percentage, 0) / graded.length) * 100
      ) / 100
    : null;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>My Grades</h1>
          <p>Calculated from the results your teachers have released.</p>
        </div>

        <button type="button" className={styles.button} onClick={() => navigate("/dashboard/assessments/my-results")}>
          My results
        </button>
      </div>

      {overall !== null && (
        <div className={styles.overall}>
          <span>Overall average</span>
          <strong>{overall}%</strong>
        </div>
      )}

      {subjects.length === 0 ? (
        <div className={styles.empty}>
          <h3>No subjects yet</h3>
          <p>You are not enrolled in any subject, so there are no grades.</p>
        </div>
      ) : (
        <div className={styles.cards}>
          {subjects.map((item) => (
            <div key={item.classSubjectId} className={styles.card}>
              <div className={styles.cardTop}>
                <div>
                  <h3>{item.subject?.name}</h3>
                  <span className={styles.muted}>
                    {item.teacher ? `${item.teacher.firstName} ${item.teacher.lastName}` : "—"}
                  </span>
                </div>

                <GradeBadge letter={item.letterGrade} />
              </div>

              {item.percentage === null ? (
                <p className={styles.muted}>
                  No released result yet. Your grade appears after your teacher
                  releases a result.
                </p>
              ) : (
                <>
                  <div className={styles.percent}>{item.percentage}%</div>
                  <p className={styles.muted}>{methodText(item)}</p>
                  <p className={styles.muted}>
                    {item.isPassed ? "Passing" : "Below passing mark"}
                  </p>
                </>
              )}

              {item.assessments.length > 0 && (
                <>
                  <button
                    type="button"
                    className={styles.link}
                    onClick={() =>
                      setOpen(open === item.classSubjectId ? null : item.classSubjectId)
                    }
                  >
                    {open === item.classSubjectId ? "Hide" : "Show"} breakdown (
                    {item.assessments.length})
                  </button>

                  {open === item.classSubjectId && (
                    <ul className={styles.breakdown}>
                      {item.assessments.map((row) => (
                        <li key={row.assessmentId}>
                          <span>
                            {row.title}
                            {row.weightage != null && (
                              <span className={styles.muted}> · {row.weightage}%</span>
                            )}
                          </span>
                          <strong>
                            {row.finalMarks}/{row.totalMarks}
                            {row.percentage != null ? ` (${row.percentage}%)` : ""}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyGrades;