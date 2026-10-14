
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../../../components/common/Loader";
import useContactMessages from "../hook/UseContactMessage";
import styles from "./ContactMessageDetails.module.css";

const STATUS_TRANSITIONS = {
  NEW: ["READ"],
  READ: ["CONTACTED"],
  CONTACTED: ["RESOLVED"],
  RESOLVED: [],
};

const STATUS_LABELS = {
  NEW: "New",
  READ: "Read",
  CONTACTED: "Contacted",
  RESOLVED: "Resolved",
};

function ContactMessageDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const {
    contactMessage,
    detailLoading,
    error,
    updateStatus,
  } = useContactMessages(id);

  // ============================================
  // STATUS CHANGE
  // ============================================

  const handleStatusChange = async (status) => {
    try {
      await updateStatus(id, status);

      toast.success(
        "Contact message status updated successfully."
      );
    } catch (error) {
      console.error(
        "Contact message status update error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to update contact message status."
      );
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (detailLoading) {
    return <Loader />;
  }

  // ============================================
  // ERROR
  // ============================================

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          {error}
        </div>
      </div>
    );
  }

  // ============================================
  // NOT FOUND
  // ============================================

  if (!contactMessage) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          Contact message not found.
        </div>
      </div>
    );
  }

  const {
    fullName,
    email,
    subject,
    message,
    status,
    createdAt,
    updatedAt,
  } = contactMessage;

  const allowedStatuses =
    STATUS_TRANSITIONS[status] || [];

  // ============================================
  // FORMAT DATES
  // ============================================

  const formattedCreatedAt = createdAt
    ? new Date(createdAt).toLocaleString()
    : "—";

  const formattedUpdatedAt = updatedAt
    ? new Date(updatedAt).toLocaleString()
    : "—";

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className={styles.container}>

      {/* HEADER */}

      <div className={styles.header}>

        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate("/dashboard/contact-messages")
          }
        >
          ← Back
        </button>

        <div>
          <h1>Contact Message Details</h1>

          <p>
            View and manage the submitted contact message.
          </p>
        </div>

      </div>

      {/* MESSAGE HEADER */}

      <div className={styles.card}>

        <div className={styles.profileHeader}>

          <div className={styles.avatar}>
            {fullName?.charAt(0)?.toUpperCase() || "?"}
          </div>

          <div>
            <h2>{fullName || "Unknown User"}</h2>

            <p>{email || "No email provided"}</p>
          </div>

          <span className={styles.statusBadge}>
            {STATUS_LABELS[status] || status}
          </span>

        </div>

      </div>

      {/* CONTACT INFORMATION */}

      <div className={styles.card}>

        <h2 className={styles.sectionTitle}>
          Contact Information
        </h2>

        <div className={styles.infoGrid}>

          <div className={styles.infoItem}>
            <span className={styles.label}>
              Full Name
            </span>

            <span className={styles.value}>
              {fullName || "—"}
            </span>
          </div>

          <div className={styles.infoItem}>
            <span className={styles.label}>
              Email
            </span>

            <span className={styles.value}>
              {email || "—"}
            </span>
          </div>

        </div>

      </div>

      {/* MESSAGE */}

      <div className={styles.card}>

        <h2 className={styles.sectionTitle}>
          Message
        </h2>

        <div className={styles.subject}>
          {subject || "No Subject"}
        </div>

        <div className={styles.message}>
          {message || "No message provided."}
        </div>

      </div>

      {/* STATUS */}

      <div className={styles.card}>

        <h2 className={styles.sectionTitle}>
          Status Management
        </h2>

        <div className={styles.currentStatus}>
          Current Status:{" "}
          <strong>
            {STATUS_LABELS[status] || status}
          </strong>
        </div>

        {allowedStatuses.length > 0 ? (
          <div className={styles.statusActions}>

            {allowedStatuses.map((nextStatus) => (
              <button
                key={nextStatus}
                type="button"
                className={styles.statusButton}
                onClick={() =>
                  handleStatusChange(nextStatus)
                }
              >
                Mark as{" "}
                {STATUS_LABELS[nextStatus] ||
                  nextStatus}
              </button>
            ))}

          </div>
        ) : (
          <p className={styles.noActions}>
            No further status changes are available.
          </p>
        )}

      </div>

      {/* DATES */}

      <div className={styles.card}>

        <h2 className={styles.sectionTitle}>
          Activity
        </h2>

        <div className={styles.infoGrid}>

          <div className={styles.infoItem}>
            <span className={styles.label}>
              Created
            </span>

            <span className={styles.value}>
              {formattedCreatedAt}
            </span>
          </div>

          <div className={styles.infoItem}>
            <span className={styles.label}>
              Last Updated
            </span>

            <span className={styles.value}>
              {formattedUpdatedAt}
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}

export default ContactMessageDetails;
