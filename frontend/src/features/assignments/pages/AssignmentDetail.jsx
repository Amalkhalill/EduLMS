import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";
import { toast } from "react-toastify";

import useAssignments from "../hook/useAssignments";
import useAssignment from "../hook/useAssignment";
import { useAuth } from "../../auth/context/AuthContext";
import useSubmission from "../hook/useSubmission";
import SubmissionForm from "../components/SubmissionForm";
import Loader from "../../../components/common/Loader";
import styles from "./AssignmentDetail.module.css";

function AssignmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // =====================================================
  // AUTH
  // =====================================================

  const { user } = useAuth();
  // =====================================================
  // SUBMISSION
  // =====================================================

  const {
    mySubmission,
    mySubmissionLoading,
    mySubmissionError,
  } = useSubmission(id);

  // =====================================================
  // GET SINGLE ASSIGNMENT
  // =====================================================

  const {
    assignment,
    loading,
    error,
  } = useAssignment(id);

  // =====================================================
  // ASSIGNMENT ACTIONS
  // =====================================================

  const {
    editAssignment,
    closeAssignmentById,
  } = useAssignments(false);

  const [actionLoading, setActionLoading] =
    useState(false);

  // =====================================================
  // SHOW FETCH ERROR TOAST
  // =====================================================

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // =====================================================
  // CHECK IF USER CAN MANAGE ASSIGNMENT
  // =====================================================

  const canManageAssignment = [
    "super_admin",
    "admin",
    "teacher",
  ].includes(user?.role);



  // =====================================================
  // CHECK IF STUDENT SUBMISSION IS CLOSED
  // =====================================================

  const isSubmissionClosed =
    assignment?.status === "closed" ||
    (
      assignment?.dueDate &&
      new Date(assignment.dueDate) < new Date()
    );
  // =====================================================
  // PUBLISH ASSIGNMENT
  // =====================================================

  const handlePublish = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to publish this assignment?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      await editAssignment(id, {
        status: "published",
      });

      toast.success(
        "Assignment published successfully"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to publish assignment"
      );
    } finally {
      setActionLoading(false);
    }
  };

  // =====================================================
  // CLOSE ASSIGNMENT
  // =====================================================

  const handleClose = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to close this assignment?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      await closeAssignmentById(id);

      toast.success(
        "Assignment closed successfully"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to close assignment"
      );
    } finally {
      setActionLoading(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading && !assignment) {
    return <Loader />;
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error && !assignment) {
    return (
      <div className={styles.error}>
        {error}
      </div>
    );
  }

  // =====================================================
  // NOT FOUND
  // =====================================================

  if (!assignment) {
    return (
      <div className={styles.message}>
        Assignment not found.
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
          navigate("/dashboard/assignments")
        }
      >
        <span className={styles.backIcon}>←</span>
        Back to Assignments
      </button>

      {/* =================================================
          HERO HEADER
      ================================================= */}

      <div className={styles.hero}>

        <div className={styles.heroContent}>

          <div className={styles.titleArea}>

            <div className={styles.eyebrow}>
              Assignment
            </div>

            <h1>
              {assignment.title}
            </h1>

            <p className={styles.description}>
              {assignment.description ||
                "No description available for this assignment."}
            </p>

          </div>

          <div className={styles.statusArea}>

            <span
              className={`${styles.status} ${styles[assignment.status]
                }`}
            >
              <span className={styles.statusDot}></span>
              {assignment.status}
            </span>

          </div>

        </div>

      </div>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <div className={styles.content}>

        {/* =================================================
            TOTAL MARKS
        ================================================= */}

        <div className={styles.marksCard}>

          <div className={styles.marksIcon}>
            ★
          </div>

          <div className={styles.marksContent}>
            <span className={styles.marksLabel}>
              Total Marks
            </span>

            <div className={styles.marksValue}>
              {assignment.totalMarks}
              <span>marks</span>
            </div>
          </div>

        </div>

        {/* =================================================
            ASSIGNMENT INFORMATION
        ================================================= */}

        <section className={styles.infoSection}>

          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.sectionEyebrow}>
                Assignment Details
              </span>

              <h2>
                Information
              </h2>
            </div>
          </div>

          <div className={styles.detailsGrid}>

            {/* CLASS */}

            <div className={styles.infoCard}>

              <div className={styles.infoIcon}>
                #
              </div>

              <div className={styles.infoText}>
                <span>Class</span>

                <strong>
                  {assignment.classSubject?.class?.name ||
                    "N/A"}
                </strong>
              </div>

            </div>

            {/* SUBJECT */}

            <div className={styles.infoCard}>

              <div className={styles.infoIcon}>
                A
              </div>

              <div className={styles.infoText}>
                <span>Subject</span>

                <strong>
                  {assignment.classSubject?.subject?.name ||
                    "N/A"}
                </strong>
              </div>

            </div>

            {/* TEACHER */}

            <div className={styles.infoCard}>

              <div className={styles.infoIcon}>
                T
              </div>

              <div className={styles.infoText}>
                <span>Teacher</span>

                <strong>
                  {assignment.classSubject?.teacher
                    ? `${assignment.classSubject.teacher.firstName} ${assignment.classSubject.teacher.lastName}`
                    : "N/A"}
                </strong>
              </div>

            </div>

            {/* DUE DATE */}

            <div className={styles.infoCard}>

              <div className={styles.infoIcon}>
                ◷
              </div>

              <div className={styles.infoText}>
                <span>Due Date</span>

                <strong>
                  {assignment.dueDate
                    ? new Date(
                      assignment.dueDate
                    ).toLocaleString()
                    : "N/A"}
                </strong>
              </div>

            </div>

          </div>

        </section>

        {/* =================================================
            ATTACHMENTS
        ================================================= */}

        <section className={styles.attachmentsSection}>

          <div className={styles.sectionHeader}>

            <div>
              <span className={styles.sectionEyebrow}>
                Resources
              </span>

              <h2>
                Attachments
              </h2>
            </div>

            {assignment.attachments?.length > 0 && (
              <span className={styles.fileCount}>
                {assignment.attachments.length}{" "}
                {assignment.attachments.length === 1
                  ? "file"
                  : "files"}
              </span>
            )}

          </div>

          {assignment.attachments?.length > 0 ? (
            <div className={styles.attachmentList}>

              {assignment.attachments.map(
                (attachment) => {

                  const attachmentUrl =
                    `http://localhost:5000${attachment.fileUrl}`;

                  return (
                    <a
                      key={attachment.id}
                      href={attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.attachmentCard}
                    >

                      <div className={styles.fileLeft}>

                        <div className={styles.fileIcon}>
                          PDF
                        </div>

                        <div className={styles.fileInfo}>

                          <strong>
                            {attachment.fileName}
                          </strong>

                          <span>
                            Assignment attachment
                          </span>

                        </div>

                      </div>

                      <div className={styles.openButton}>
                        Open
                        <span>↗</span>
                      </div>

                    </a>
                  );
                }
              )}

            </div>
          ) : (
            <div className={styles.noAttachments}>
              <div className={styles.emptyIcon}>
                📎
              </div>

              <div>
                <strong>
                  No attachments
                </strong>

                <p>
                  There are no files attached to this assignment.
                </p>
              </div>
            </div>
          )}

        </section>

        {/* =================================================
    STUDENT SUBMISSION
================================================= */}

        {user?.role === "student" && (
          <section className={styles.submissionSection}>
            {mySubmissionLoading ? (
              <Loader />
            ) : mySubmissionError ? (
              <div className={styles.error}>
                {mySubmissionError}
              </div>
            ) : mySubmission ? (
              <div>
                <div className={styles.sectionHeader}>
                  <div>
                    <span className={styles.sectionEyebrow}>
                      Your Submission
                    </span>

                    <h2>
                      Submission Details
                    </h2>
                  </div>
                </div>

                <div className={styles.submissionCard}>
                  <div className={styles.submissionStatus}>
                    <span>Status</span>

                    <strong>
                      {mySubmission.status}
                    </strong>
                  </div>

                  <div className={styles.submissionContent}>
                    <span>Your Answer</span>

                    <p>
                      {mySubmission.content ||
                        "No written answer was provided."}
                    </p>
                  </div>

                  {mySubmission.attachments?.length > 0 && (
                    <div className={styles.submissionFiles}>
                      <span>Submitted Files</span>

                      {mySubmission.attachments.map(
                        (attachment) => {
                          const fileUrl =
                            `http://localhost:5000${attachment.fileUrl}`;

                          return (
                            <a
                              key={attachment.id}
                              href={fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {attachment.fileName}
                            </a>
                          );
                        }
                      )}
                    </div>
                  )}

                  {mySubmission.status === "graded" && (
                    <div className={styles.gradingResult}>
                      <div>
                        <span>Marks</span>

                        <strong>
                          {mySubmission.marks} /{" "}
                          {assignment.totalMarks}
                        </strong>
                      </div>

                      <div>
                        <span>Teacher Feedback</span>

                        <p>
                          {mySubmission.feedback ||
                            "No feedback provided."}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : isSubmissionClosed ? (
              <div className={styles.submissionClosed}>
                <div className={styles.submissionClosedIcon}>
                  ⏰
                </div>

                <div>
                  <strong>Submission Closed</strong>

                  <p>
                    The due date for this assignment has passed.
                    You can no longer submit this assignment.
                  </p>
                </div>
              </div>
            ) : (
              <SubmissionForm
                assignmentId={assignment.id}
              />
            )}
          </section>
        )}

      </div>

      {/* =================================================
          ACTIONS
          Only Admin / Teacher / Super Admin
      ================================================= */}

      {canManageAssignment && (
        <div className={styles.actionsBar}>

          <div className={styles.actionsInfo}>
            <span>
              Assignment Actions
            </span>

            <p>
              Manage this assignment from here.
            </p>
          </div>

          <div className={styles.actions}>

            {/* EDIT */}

            {assignment.status !== "closed" && (
              <button
                type="button"
                className={styles.editButton}
                onClick={() =>
                  navigate(
                    `/dashboard/assignments/${assignment.id}/edit`
                  )
                }
                disabled={actionLoading}
              >
                Edit Assignment
              </button>
            )}


            {/* VIEW SUBMISSIONS */}

            {canManageAssignment && (
              <button
                type="button"
                className={styles.editButton}
                onClick={() =>
                  navigate(
                    `/dashboard/assignments/${assignment.id}/submissions`
                  )
                }
                disabled={actionLoading}
              >
                View Submissions
              </button>
            )}
            {/* PUBLISH */}

            {assignment.status === "draft" && (
              <button
                type="button"
                className={styles.publishButton}
                onClick={handlePublish}
                disabled={actionLoading}
              >
                {actionLoading
                  ? "Publishing..."
                  : "Publish Assignment"}
              </button>
            )}

            {/* CLOSE */}

            {assignment.status === "published" && (
              <button
                type="button"
                className={styles.closeButton}
                onClick={handleClose}
                disabled={actionLoading}
              >
                {actionLoading
                  ? "Closing..."
                  : "Close Assignment"}
              </button>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default AssignmentDetail;

