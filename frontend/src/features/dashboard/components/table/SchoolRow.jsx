import {
  MdVisibility,
  MdEdit,
  MdMoreVert,
} from "react-icons/md";

import styles from "./SchoolRow.module.css";


function SchoolRow({ school }) {

  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (status) => {

    switch (status?.toLowerCase()) {

      case "active":
        return styles.statusActive;

      case "pending":
        return styles.statusPending;

      case "inactive":
        return styles.statusInactive;

      case "suspended":
        return styles.statusSuspended;

      default:
        return styles.statusDefault;
    }
  };


  // =====================================================
  // FORMAT STATUS
  // =====================================================

  const formatStatus = (status) => {

    if (!status) {
      return "-";
    }

    return (
      status.charAt(0).toUpperCase() +
      status.slice(1)
    );
  };


  // =====================================================
  // FORMAT CREATED DATE
  // =====================================================

  const formatDate = (date) => {

    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };


  return (

    <tr className={styles.row}>

      {/* =================================================
          SCHOOL
      ================================================= */}

      <td className={styles.schoolCell}>

        <span className={styles.schoolName}>
          {school.name || "-"}
        </span>

      </td>


      {/* =================================================
          ADMIN
      ================================================= */}

      <td>

        {school.admin || "-"}

      </td>


      {/* =================================================
          STUDENTS
      ================================================= */}

      <td>

        {school.students ?? 0}

      </td>


      {/* =================================================
          PLAN
          Backend currently does not send plan.
      ================================================= */}

      <td>

        <span className={styles.plan}>
          -
        </span>

      </td>


      {/* =================================================
          STATUS
      ================================================= */}

      <td>

        <span
          className={`${styles.statusBadge} ${
            getStatusClass(school.status)
          }`}
        >

          <span
            className={styles.statusDot}
          ></span>

          {formatStatus(school.status)}

        </span>

      </td>


      {/* =================================================
          CREATED
      ================================================= */}

      <td className={styles.createdAt}>

        {formatDate(school.createdAt)}

      </td>


      {/* =================================================
          ACTIONS
      ================================================= */}

      <td>

        <div className={styles.actions}>

          {/* VIEW */}

          <button
            type="button"
            className={styles.actionButton}
            aria-label="View school"
            title="View school"
          >
            <MdVisibility />
          </button>


          {/* EDIT */}

          <button
            type="button"
            className={styles.actionButton}
            aria-label="Edit school"
            title="Edit school"
          >
            <MdEdit />
          </button>


          {/* MORE */}

          <button
            type="button"
            className={styles.actionButton}
            aria-label="More actions"
            title="More actions"
          >
            <MdMoreVert />
          </button>

        </div>

      </td>

    </tr>

  );
}


export default SchoolRow;
