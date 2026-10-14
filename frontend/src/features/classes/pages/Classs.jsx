
import { useNavigate } from "react-router-dom";

import useClasses from "../hooks/useClasses";
import ClassTable from "../components/ClassTable";

import { toast } from "react-toastify";

import styles from "./Classes.module.css";
import Loader from "../../../components/common/Loader";
function Classes() {
  const navigate = useNavigate();

  const {
    classes,
    loading,
    error,
    remove,
    activate,
    deactivate,
  } = useClasses();

  // ============================================
  // CREATE CLASS
  // ============================================

  const handleCreate = () => {
    navigate("/dashboard/classes/create");
  };

  // ============================================
  // EDIT CLASS
  // ============================================

  const handleEdit = (classRecord) => {
    navigate(
      `/dashboard/classes/${classRecord.id}/edit`
    );
  };

  // ============================================
  // ASSIGN TEACHER
  // ============================================

  const handleAssignTeacher = (classRecord) => {
    navigate(
      `/dashboard/classes/${classRecord.id}/assign-teacher`
    );
  };

  // ============================================
  // REMOVE TEACHER
  // ============================================

  const handleRemoveTeacher = async (id) => {
    try {
      await remove(id);

      toast.success(
        "Teacher removed from class successfully."
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to remove teacher."
      );
    }
  };

  // ============================================
  // ACTIVATE CLASS
  // ============================================

  const handleActivate = async (id) => {
    try {
      await activate(id);

      toast.success(
        "Class activated successfully."
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to activate class."
      );
    }
  };

  // ============================================
  // DEACTIVATE CLASS
  // ============================================

  const handleDeactivate = async (id) => {
    try {
      await deactivate(id);

      toast.success(
        "Class deactivated successfully."
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to deactivate class."
      );
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (loading) {
  return (
    <div className={styles.loading}>
      <Loader />
    </div>
  );
}

  // ============================================
  // ERROR
  // ============================================

  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>
          {error}
        </div>
      </div>
    );
  }

  // ============================================
  // PAGE
  // ============================================

  return (
    <div className={styles.page}>
      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>
            Classes & Sections
          </h1>

          <p className={styles.subtitle}>
            Manage classes, teachers, and class
            status.
          </p>

          <p className={styles.total}>
            Total Classes:{" "}
            <strong>{classes.length}</strong>
          </p>
        </div>

        <button
          className={styles.addButton}
          type="button"
          onClick={handleCreate}
        >
          + Add Class
        </button>
      </div>

      {/* ========================================
          CLASS TABLE
      ======================================== */}

      <div className={styles.tableSection}>
        <ClassTable
          classes={classes}
          onEdit={handleEdit}
          onAssignTeacher={handleAssignTeacher}
          onRemoveTeacher={handleRemoveTeacher}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
        />
      </div>
    </div>
  );
}

export default Classes;
