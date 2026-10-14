
import styles from "./DemoRequestRow.module.css";

// ============================================
// STATUS TRANSITIONS
// ============================================

const STATUS_TRANSITIONS = {
  pending: [
    "contacted",
    "rejected",
  ],

  contacted: [
    "demo_scheduled",
    "rejected",
  ],

  demo_scheduled: [
    "converted",
    "rejected",
  ],

  converted: [],

  rejected: [],
};

// ============================================
// STATUS LABELS
// ============================================

const STATUS_LABELS = {
  pending: "Pending",
  contacted: "Contacted",
  demo_scheduled: "Demo Scheduled",
  converted: "Converted",
  rejected: "Rejected",
};

function DemoRequestRow({
  demoRequest,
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
      demoRequest.id,
      nextStatus
    );
  };

  // ============================================
  // CREATED DATE
  // ============================================

  const createdDate = new Date(
    demoRequest.createdAt
  ).toLocaleDateString();

  // ============================================
  // LOCATION
  // ============================================

  const location = `${demoRequest.city}, ${demoRequest.country}`;

  // ============================================
  // ALLOWED NEXT STATUSES
  // ============================================

  const allowedNextStatuses =
    STATUS_TRANSITIONS[demoRequest.status] || [];

  // ============================================
  // RETURN
  // ============================================

  return (
    <tr className={styles.row}>

      {/* NAME */}

      <td className={styles.nameCell}>
        <div className={styles.nameWrapper}>
          <span className={styles.name}>
            {demoRequest.fullName}
          </span>

          <span className={styles.email}>
            {demoRequest.email}
          </span>
        </div>
      </td>

      {/* INSTITUTE */}

      <td className={styles.instituteCell}>
        {demoRequest.instituteName}
      </td>

      {/* DESIGNATION */}

      <td className={styles.designationCell}>
        {demoRequest.designation}
      </td>

      {/* SCHOOLS */}

      <td className={styles.centerCell}>
        {demoRequest.numberOfSchools}
      </td>

      {/* STUDENTS */}

      <td className={styles.centerCell}>
        {demoRequest.numberOfStudents}
      </td>

      {/* LOCATION */}

      <td className={styles.locationCell}>
        {location}
      </td>

      {/* STATUS */}

      <td className={styles.centerCell}>

        {allowedNextStatuses.length > 0 ? (
          <select
            value=""
            onChange={handleStatusChange}
            className={styles.statusSelect}
            aria-label={`Change status for ${demoRequest.fullName}`}
          >
            <option value="" disabled>
              {STATUS_LABELS[demoRequest.status]}
            </option>

            {allowedNextStatuses.map(
              (status) => (
                <option
                  key={status}
                  value={status}
                >
                  {STATUS_LABELS[status]}
                </option>
              )
            )}
          </select>
        ) : (
          <span className={styles.statusBadge}>
            {STATUS_LABELS[demoRequest.status]}
          </span>
        )}

      </td>

      {/* CREATED */}

      <td className={styles.centerCell}>
        {createdDate}
      </td>

      {/* ACTIONS */}

      <td className={styles.centerCell}>

        <button
          type="button"
          className={styles.viewButton}
          onClick={() => onView(demoRequest)}
        >
          View
        </button>

      </td>

    </tr>
  );
}

export default DemoRequestRow;

