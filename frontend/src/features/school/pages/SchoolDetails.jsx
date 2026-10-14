
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import useSchool from "../hooks/useSchool";

import styles from "./SchoolDetails.module.css";
import Loader from "../../../components/common/Loader";

function SchoolDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const {
    school,
    loading,
    error,
  } = useSchool(id);

  // ============================================
  // LOADING
  // ============================================

  if (loading) {
  return <Loader />;
}

  // ============================================
  // ERROR
  // ============================================

  if (error) {
    return (
      <div>
        {error}
      </div>
    );
  }

  // ============================================
  // SCHOOL NOT FOUND
  // ============================================

  if (!school) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorCard}>

          <div className={styles.errorIcon}>
            !
          </div>

          <h2 className={styles.errorTitle}>
            School not found
          </h2>

          <p className={styles.errorText}>
            The school you are looking for
            could not be found.
          </p>

          <button
            className={styles.backButton}
            type="button"
            onClick={() =>
              navigate("/dashboard/schools")
            }
          >
            Back to Schools
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>

      {/* ========================================
          HEADER
      ======================================== */}

      <div className={styles.header}>

        <div className={styles.headerContent}>

          <span className={styles.eyebrow}>
            School Management
          </span>

          <h1 className={styles.title}>
            School Details
          </h1>

          <p className={styles.subtitle}>
            View complete information about this
            school.
          </p>

        </div>

        <button
          className={styles.addButton}
          type="button"
          onClick={() =>
            navigate(
              `/dashboard/schools/${school.id}/edit`
            )
          }
        >
          Edit School
        </button>

      </div>

      {/* ========================================
          DETAILS CARD
      ======================================== */}

      <div className={styles.detailsCard}>

        {/* CARD HEADER */}

        <div className={styles.cardHeader}>

          <div>

            <h2 className={styles.cardTitle}>
              School Information
            </h2>

            <p className={styles.cardSubtitle}>
              Basic details and account information.
            </p>

          </div>

          <span
            className={`${styles.status} ${school.status === "active"
                ? styles.statusActive
                : styles.statusInactive
              }`}
          >
            <span className={styles.statusDot} />

            {school.status}
          </span>

        </div>

        {/* DETAILS */}

        <div className={styles.detailsGrid}>

          {/* SCHOOL NAME */}

          <div className={styles.detailItem}>

            <span className={styles.detailLabel}>
              School Name
            </span>

            <strong className={styles.detailValue}>
              {school.name}
            </strong>

          </div>

          {/* CODE */}

          <div className={styles.detailItem}>

            <span className={styles.detailLabel}>
              School Code
            </span>

            <strong
              className={`${styles.detailValue} ${styles.code}`}
            >
              {school.code || "-"}
            </strong>

          </div>

          {/* EMAIL */}

          <div className={styles.detailItem}>

            <span className={styles.detailLabel}>
              Email
            </span>

            <strong className={styles.detailValue}>
              {school.email}
            </strong>

          </div>

          {/* PHONE */}

          <div className={styles.detailItem}>

            <span className={styles.detailLabel}>
              Phone
            </span>

            <strong className={styles.detailValue}>
              {school.phone || "-"}
            </strong>

          </div>

          {/* ADDRESS */}

          <div
            className={`${styles.detailItem} ${styles.fullWidth}`}
          >
            <span className={styles.detailLabel}>
              Address
            </span>

            <strong className={styles.detailValue}>
              {school.address || "-"}
            </strong>
          </div>

          {/* CREATED DATE */}

          <div className={styles.detailItem}>

            <span className={styles.detailLabel}>
              Created At
            </span>

            <strong className={styles.detailValue}>
              {school.createdAt
                ? new Date(
                  school.createdAt
                ).toLocaleDateString()
                : "-"}
            </strong>

          </div>

          {/* STATUS */}

          <div className={styles.detailItem}>

            <span className={styles.detailLabel}>
              Account Status
            </span>

            <strong className={styles.detailValue}>
              {school.status}
            </strong>

          </div>

        </div>

        {/* FOOTER */}

        <div className={styles.cardFooter}>

          <button
            className={styles.cancelButton}
            type="button"
            onClick={() =>
              navigate("/dashboard/schools")
            }
          >
            Back to Schools
          </button>

        </div>

      </div>

    </div>
  );
}

export default SchoolDetails;
