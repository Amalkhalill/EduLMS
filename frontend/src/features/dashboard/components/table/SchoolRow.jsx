import { useNavigate } from "react-router-dom";
import { MdVisibility, MdEdit } from "react-icons/md";

import styles from "./SchoolRow.module.css";

function SchoolRow({ school }) {
  const navigate = useNavigate();

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return styles.statusActive;
      case "pending":
        return styles.statusPending;
      case "inactive":
        return styles.statusInactive;
      default:
        return styles.statusDefault;
    }
  };

  const formatStatus = (status) =>
    status ? status.charAt(0).toUpperCase() + status.slice(1) : "-";

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  return (
    <tr className={styles.row}>
      <td className={styles.schoolCell}>
        <span className={styles.schoolName}>{school.name || "-"}</span>
      </td>

      <td>{school.admin || "-"}</td>

      <td>{school.students ?? 0}</td>

      <td>
        <span className={`${styles.statusBadge} ${getStatusClass(school.status)}`}>
          <span className={styles.statusDot}></span>
          {formatStatus(school.status)}
        </span>
      </td>

      <td className={styles.createdAt}>{formatDate(school.createdAt)}</td>

      <td>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.actionButton}
            aria-label="View school"
            title="View school"
            onClick={() => navigate(`/dashboard/schools/${school.id}`)}
          >
            <MdVisibility />
          </button>

          <button
            type="button"
            className={styles.actionButton}
            aria-label="Edit school"
            title="Edit school"
            onClick={() => navigate(`/dashboard/schools/${school.id}/edit`)}
          >
            <MdEdit />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default SchoolRow;