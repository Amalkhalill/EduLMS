import { useNavigate } from "react-router-dom";

import styles from "./AssignmentTable.module.css";

function AssignmentTable({ assignments }) {
  const navigate = useNavigate();

  if (!assignments || assignments.length === 0) {
    return (
      <div className={styles.empty}>
        <h3>No assignments found</h3>
        <p>
          There are no assignments available at the moment.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {Array.isArray(assignments) &&
        assignments.map((assignment) => (
          <div
            className={styles.card}
            key={assignment.id}
          >
            <div className={styles.header}>
              <div>
                <h3
                  className={styles.title}
                  onClick={() =>
                    navigate(
                      `/dashboard/assignments/${assignment.id}`
                    )
                  }
                >
                  {assignment.title}
                </h3>

                <p className={styles.description}>
                  {assignment.description ||
                    "No description"}
                </p>
              </div>

              <span
                className={`${styles.status} ${
                  styles[assignment.status]
                }`}
              >
                {assignment.status}
              </span>
            </div>

            <div className={styles.details}>
              <div>
                <span>Class</span>
                <strong>
                  {assignment.classSubject?.class?.name ||
                    "N/A"}
                </strong>
              </div>

              <div>
                <span>Subject</span>
                <strong>
                  {assignment.classSubject?.subject?.name ||
                    "N/A"}
                </strong>
              </div>

              <div>
                <span>Teacher</span>
                <strong>
                  {assignment.classSubject?.teacher
                    ? `${assignment.classSubject.teacher.firstName} ${assignment.classSubject.teacher.lastName}`
                    : "N/A"}
                </strong>
              </div>

              <div>
                <span>Due Date</span>
                <strong>
                  {assignment.dueDate
                    ? new Date(
                        assignment.dueDate
                      ).toLocaleDateString()
                    : "N/A"}
                </strong>
              </div>

              <div>
                <span>Total Marks</span>
                <strong>
                  {assignment.totalMarks}
                </strong>
              </div>
            </div>

            <div className={styles.footer}>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/dashboard/assignments/${assignment.id}`
                  )
                }
              >
                View Details
              </button>
            </div>
          </div>
        ))}
    </div>
  );
}

export default AssignmentTable;