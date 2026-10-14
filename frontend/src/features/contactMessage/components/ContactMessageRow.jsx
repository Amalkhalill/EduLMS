
import styles from "./ContactMessageRow.module.css";

// ============================================
// STATUS TRANSITIONS
// ============================================

const STATUS_TRANSITIONS = {
  pending: ["in_progress", "resolved"],
  in_progress: ["resolved"],
  resolved: [],
};

// ============================================
// STATUS LABELS
// ============================================



const STATUS_LABELS = {
  pending: "Pending",
  in_progress: "In Progress",
  resolved: "Resolved",
};

// ============================================
// CONTACT MESSAGE ROW
// ============================================

function ContactMessageRow({
  contactMessage,
  onView,
  onStatusChange,
}) {
  // ============================================
  // STATUS CHANGE
  // ============================================

  const handleStatusChange = (event) => {
    const nextStatus = event.target.value;

    if (!nextStatus) {
      return;
    }

    onStatusChange(
      contactMessage.id,
      nextStatus
    );
  };

  // ============================================
  // DATA
  // ============================================

  const {
    fullName,
    email,
    subject,
    status,
    createdAt,
  } = contactMessage;

  // ============================================
  // ALLOWED NEXT STATUSES
  // ============================================

  const allowedStatuses =
    STATUS_TRANSITIONS[status] || [];

  // ============================================
  // FORMAT DATE
  // ============================================

  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString()
    : "—";

  return (
    <tr className={styles.row}>

      {/* NAME */}
      <td className={styles.cell}>
        <div className={styles.name}>
          {fullName || "—"}
        </div>
      </td>

      {/* EMAIL */}
      <td className={styles.cell}>
        <div className={styles.email}>
          {email || "—"}
        </div>
      </td>

      {/* SUBJECT */}
      <td className={styles.cell}>
        <div className={styles.subject}>
          {subject || "No Subject"}
        </div>
      </td>

      {/* STATUS */}
      <td
        className={`${styles.cell} ${styles.centerCell}`}
      >
        {allowedStatuses.length > 0 ? (
          <select
            value={status}
            onChange={handleStatusChange}
            className={styles.statusSelect}
          >
            <option value={status}>
              {STATUS_LABELS[status] || status}
            </option>

            {allowedStatuses.map((nextStatus) => (
              <option
                key={nextStatus}
                value={nextStatus}
              >
                {STATUS_LABELS[nextStatus] ||
                  nextStatus}
              </option>
            ))}
          </select>
        ) : (
          <span className={styles.statusBadge}>
            {STATUS_LABELS[status] || status}
          </span>
        )}
      </td>

      {/* CREATED */}
      <td
        className={`${styles.cell} ${styles.centerCell}`}
      >
        {formattedDate}
      </td>

      {/* ACTIONS */}
      <td
        className={`${styles.cell} ${styles.centerCell}`}
      >
        <button
          type="button"
          className={styles.viewButton}
          onClick={() => onView(contactMessage)}
        >
          View
        </button>
      </td>

    </tr>
  );
}

export default ContactMessageRow;
