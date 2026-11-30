import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../../auth/context/AuthContext";
import { getStudentSubjects } from "../../../api/studentSubjectApi";
import Loader from "../../../components/common/Loader";

import styles from "./MySubjects.module.css";

function MySubjects() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["student-subjects", "mine", user?.id],
    queryFn: () => getStudentSubjects(user.id),
    enabled: Boolean(user?.id),
  });

  if (isPending) return <Loader />;

  if (isError) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>
          {error.response?.data?.message || "Failed to load your subjects."}

          <div>
            <button type="button" className={styles.button} onClick={() => refetch()}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const rows = data?.data || [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>My Subjects</h1>
          <p>The subjects you are enrolled in.</p>
        </div>

        <button
          type="button"
          className={styles.button}
          onClick={() => navigate("/dashboard/assessments")}
        >
          My assessments
        </button>
      </div>

      {rows.length === 0 ? (
        <div className={styles.empty}>
          <h3>No subjects yet</h3>
          <p>
            You are not enrolled in any subject. Please contact your teacher or
            school admin.
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {rows.map((row) => {
            const subject = row.classSubject?.subject;
            const teacher = row.classSubject?.teacher;

            return (
              <div key={row.id} className={styles.card}>
                <h3>{subject?.name || "Subject"}</h3>

                {subject?.code && <span className={styles.code}>{subject.code}</span>}

                {subject?.description && (
                  <p className={styles.description}>{subject.description}</p>
                )}

                <dl>
                  <div>
                    <dt>Class</dt>
                    <dd>{row.classSubject?.class?.name || "-"}</dd>
                  </div>

                  <div>
                    <dt>Teacher</dt>
                    <dd>
                      {teacher ? `${teacher.firstName} ${teacher.lastName}` : "-"}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MySubjects;