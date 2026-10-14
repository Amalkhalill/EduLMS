import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";
import { toast } from "react-toastify";

import useSubmission from "../hook/useSubmission";
import Loader from "../../../components/common/Loader";

import styles from "./GradeSubmission.module.css";

function GradeSubmission() {
  const {
    id: assignmentId,
    submissionId,
  } = useParams();

  const navigate = useNavigate();

  // =====================================================
  // SUBMISSIONS
  // =====================================================

  const {
    submissions,
    submissionsLoading,
    submissionsError,
    gradeSubmission,
    grading,
    gradeError,
  } = useSubmission(assignmentId);

  // =====================================================
  // FIND CURRENT SUBMISSION
  // =====================================================

  const submission = submissions.find(
    (item) => item.id === submissionId
  );

  // =====================================================
  // FORM DATA
  // =====================================================

  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");

  // =====================================================
  // LOAD EXISTING GRADE
  // =====================================================

  useEffect(() => {
    if (!submission) return;

    setMarks(
      submission.marks !== null &&
        submission.marks !== undefined
        ? submission.marks
        : ""
    );

    setFeedback(
      submission.feedback || ""
    );
  }, [submission]);

  // =====================================================
  // SHOW GRADE ERROR
  // =====================================================

  useEffect(() => {
    if (gradeError) {
      toast.error(gradeError);
    }
  }, [gradeError]);

  // =====================================================
  // HANDLE SUBMIT
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (marks === "") {
      toast.error("Please enter marks.");
      return;
    }

    try {
      await gradeSubmission({
        submissionId,
        data: {
          marks: Number(marks),
          feedback: feedback.trim(),
        },
      });

      toast.success(
        "Submission graded successfully."
      );

      navigate(
        `/dashboard/assignments/${assignmentId}/submissions`
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to grade submission."
      );
    }
  };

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
  // SUBMISSION NOT FOUND
  // =====================================================

  if (!submission) {
    return (
      <div className={styles.message}>
        Submission not found.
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
            `/dashboard/assignments/${assignmentId}/submissions`
          )
        }
      >
        ← Back to Submissions
      </button>

      {/* =================================================
          HEADER
      ================================================= */}

      <div className={styles.header}>

        <div>
          <span className={styles.eyebrow}>
            Student Submission
          </span>

          <h1>
            Grade Submission
          </h1>

          <p>
            Review the student's work and provide
            marks and feedback.
          </p>
        </div>

      </div>

      {/* =================================================
          STUDENT INFORMATION
      ================================================= */}

      <div className={styles.studentCard}>

        <div className={styles.avatar}>
          {submission.student?.firstName
            ?.charAt(0)
            .toUpperCase()}
        </div>

        <div>
          <strong>
            {submission.student?.firstName}{" "}
            {submission.student?.lastName}
          </strong>

          <span>
            {submission.student?.email}
          </span>
        </div>

      </div>

      {/* =================================================
          STUDENT ANSWER
      ================================================= */}

      <section className={styles.section}>

        <div className={styles.sectionHeader}>
          <span className={styles.sectionEyebrow}>
            Student Work
          </span>

          <h2>
            Submitted Answer
          </h2>
        </div>

        <div className={styles.answerCard}>
          <p>
            {submission.content ||
              "No written answer was provided."}
          </p>
        </div>

      </section>

      {/* =================================================
          ATTACHMENTS
      ================================================= */}

      {submission.attachments?.length > 0 && (
        <section className={styles.section}>

          <div className={styles.sectionHeader}>
            <span className={styles.sectionEyebrow}>
              Resources
            </span>

            <h2>
              Submitted Files
            </h2>
          </div>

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
                    📎 {attachment.fileName}
                  </a>
                );
              }
            )}

          </div>

        </section>
      )}

      {/* =================================================
          GRADE FORM
      ================================================= */}

      <section className={styles.section}>

        <div className={styles.sectionHeader}>
          <span className={styles.sectionEyebrow}>
            Evaluation
          </span>

          <h2>
            Grade Student
          </h2>
        </div>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
        >

          {/* MARKS */}

          <div className={styles.formGroup}>

            <label htmlFor="marks">
              Marks
            </label>

            <input
              id="marks"
              type="number"
              min="0"
              max={submission.assignment?.totalMarks}
              step="1"
              value={marks}
              onChange={(event) =>
                setMarks(event.target.value)
              }
              placeholder="Enter marks"
              disabled={grading}
              required
            />

            <span className={styles.helpText}>
              Total marks:{" "}
              {submission.assignment?.totalMarks}
            </span>

          </div>

          {/* FEEDBACK */}

          <div className={styles.formGroup}>

            <label htmlFor="feedback">
              Teacher Feedback
            </label>

            <textarea
              id="feedback"
              value={feedback}
              onChange={(event) =>
                setFeedback(event.target.value)
              }
              placeholder="Write feedback for the student..."
              rows={6}
              disabled={grading}
            />

          </div>

          {/* ACTIONS */}

          <div className={styles.actions}>

            <button
              type="button"
              className={styles.cancelButton}
              onClick={() =>
                navigate(
                  `/dashboard/assignments/${assignmentId}/submissions`
                )
              }
              disabled={grading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={grading}
            >
              {grading
                ? "Saving Grade..."
                : submission.status === "graded"
                  ? "Update Grade"
                  : "Save Grade"}
            </button>

          </div>

        </form>

      </section>

    </div>
  );
}

export default GradeSubmission;