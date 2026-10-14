
import { useNavigate } from "react-router-dom";

import { toast } from "react-toastify";

import useSchools from "../hooks/useSchools";

import SchoolTable from "../components/SchoolTable";

import styles from "./School.module.css";
import Loader from "../../../components/common/Loader";

function School() {
  const navigate = useNavigate();

  const {
    schools,
    loading,
    error,
    activate,
    deactivate,
  } = useSchools();

  // ============================================
  // CREATE
  // ============================================

  const handleCreate = () => {
    navigate("/dashboard/schools/create");
  };

  // ============================================
  // EDIT
  // ============================================

  const handleEdit = (school) => {
    navigate(
      `/dashboard/schools/${school.id}/edit`
    );
  };

  // ============================================
  // VIEW
  // ============================================

  const handleView = (school) => {
    navigate(
      `/dashboard/schools/${school.id}`
    );
  };

  // ============================================
  // ACTIVATE SCHOOL
  // ============================================

  const handleActivate = async (id) => {
    try {
      await activate(id);

      toast.success(
        "School activated successfully."
      );
    } catch (error) {
      console.error(
        "Activate school error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to activate school."
      );
    }
  };

  // ============================================
  // DEACTIVATE SCHOOL
  // ============================================

  const handleDeactivate = async (id) => {
    try {
      await deactivate(id);

      toast.success(
        "School deactivated successfully."
      );
    } catch (error) {
      console.error(
        "Deactivate school error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to deactivate school."
      );
    }
  };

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
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>

      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <div className={styles.header}>

        <div className={styles.headerContent}>

          <span className={styles.eyebrow}>
            School Management
          </span>

          <h1 className={styles.title}>
            Schools
          </h1>

          <p className={styles.subtitle}>
            Manage schools, their information,
            and account status.
          </p>

          <div className={styles.total}>

            <span>
              Total Schools
            </span>

            <strong>
              {schools.length}
            </strong>

          </div>

        </div>

        <button
          className={styles.addButton}
          type="button"
          onClick={handleCreate}
        >
          <span className={styles.addIcon}>
            +
          </span>

          Add School
        </button>

      </div>

      {/* ========================================
          TABLE
      ======================================== */}

      <div className={styles.tableSection}>

        {/* <div className={styles.tableHeader}>

          <div>

            <h2 className={styles.tableTitle}>
              All Schools
            </h2>

            <p className={styles.tableSubtitle}>
              View and manage registered schools.
            </p>

          </div>

        </div> */}

        <SchoolTable
          schools={schools}
          onEdit={handleEdit}
          onView={handleView}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
        />

      </div>

    </div>
  );
}

export default School;


