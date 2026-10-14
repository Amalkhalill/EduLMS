import { useNavigate, useParams } from "react-router-dom";

import useSubmission from "../hook/useSubmission";

import Loader from "../../../components/common/Loader";

import styles from "./AssignmentSubmissions.module.css";

function AssignmentSubmissions() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    submissions,
    submissionsLoading,
    submissionsError,
  } = useSubmission(id);

  // =====================================================
  // LOADING
  // =====================================================

  if (submissionsLoading) {
    return <Loader />;
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (submissionsError) {
    return (
      <div className={styles.error}>
        {submissionsError}
      </div>
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className={styles.page}>

      {/* =================================================
          BACK
      ================================================= */}

      <button
        type="button"
        className={styles.backButton}
        onClick={() =>
          navigate(
            `/dashboard/assignments/${id}`
          )
        }
      >
        ← Back to Assignment
      </button>

      {/* =================================================
          HEADER
      ================================================= */}

      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>
            Assignment
          </span>

          <h1>
            Student Submissions
          </h1>

          <p>
            View and grade submissions from
            students.
          </p>
        </div>

        <div className={styles.count}>
          <strong>
            {submissions.length}
          </strong>

          <span>
            {submissions.length === 1
              ? "Submission"
              : "Submissions"}
          </span>
        </div>
      </div>

      {/* =================================================
          EMPTY STATE
      ================================================= */}

      {submissions.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            📝
          </div>

          <h2>
            No submissions yet
          </h2>

          <p>
            Students have not submitted this
            assignment yet.
          </p>
        </div>
      ) : (
        <div className={styles.submissionList}>

          {submissions.map((submission) => (
            <div
              key={submission.id}
              className={styles.submissionCard}
            >

              {/* =================================================
                  STUDENT
              ================================================= */}

              <div className={styles.studentSection}>

                <div className={styles.avatar}>
                  {submission.student?.firstName
                    ?.charAt(0)
                    .toUpperCase()}
                </div>

                <div className={styles.studentInfo}>
                  <h2>
                    {submission.student?.firstName}{" "}
                    {submission.student?.lastName}
                  </h2>

                  <p>
                    {submission.student?.email}
                  </p>
                </div>

              </div>

              {/* =================================================
                  STATUS
              ================================================= */}

              <div className={styles.statusSection}>

                <span
                  className={`${styles.status} ${
                    styles[submission.status]
                  }`}
                >
                  {submission.status}
                </span>

                <span className={styles.date}>
                  Submitted{" "}
                  {new Date(
                    submission.submittedAt
                  ).toLocaleString()}
                </span>

              </div>

              {/* =================================================
                  CONTENT
              ================================================= */}

              <div className={styles.contentSection}>

                <span className={styles.label}>
                  Student Answer
                </span>

                <p>
                  {submission.content ||
                    "No written answer provided."}
                </p>

              </div>

              {/* =================================================
                  ATTACHMENTS
              ================================================= */}

              {submission.attachments?.length > 0 && (
                <div className={styles.filesSection}>

                  <span className={styles.label}>
                    Submitted Files
                  </span>

                  <div className={styles.files}>

                    {submission.attachments.map(
                      (attachment) => {

                        const fileUrl =
                          `http://localhost:5000${attachment.fileUrl}`;

                        return (
                          <a
                            key={attachment.id}
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.file}
                          >
                            📎{" "}
                            {attachment.fileName}
                          </a>
                        );
                      }
                    )}

                  </div>

                </div>
              )}

              {/* =================================================
                  GRADING
              ================================================= */}

              <div className={styles.footer}>

                <div>
                  <span className={styles.label}>
                    Marks
                  </span>

                  <strong>
                    {submission.status === "graded"
                      ? submission.marks
                      : "Not graded"}
                  </strong>
                </div>

                <button
                  type="button"
                  className={styles.gradeButton}
                  onClick={() =>
                    navigate(
                      `/dashboard/assignments/${id}/submissions/${submission.id}/grade`
                    )
                  }
                >
                  {submission.status === "graded"
                    ? "View / Edit Grade"
                    : "Grade Submission"}
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default AssignmentSubmissions;