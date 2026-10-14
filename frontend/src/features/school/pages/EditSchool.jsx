import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";

import useSchools from "../hooks/useSchools";
import useSchool from "../hooks/useSchool";

import SchoolForm from "../components/SchoolForm";

import styles from "./School.module.css";
import Loader from "../../../components/common/Loader";

function EditSchool() {
  const navigate = useNavigate();
  const { id } = useParams();

  // ============================================
  // GET SINGLE SCHOOL
  // ============================================

  const {
    school,
    loading,
    error,
  } = useSchool(id);

  // ============================================
  // UPDATE SCHOOL
  // ============================================

  const { editSchool } = useSchools();

  // ============================================
  // UPDATE HANDLER
  // ============================================

  const handleSubmit = async (schoolData) => {
    try {
      await editSchool(id, schoolData);

      toast.success(
        "School updated successfully."
      );

      navigate("/dashboard/schools");
    } catch (error) {
      console.error(
        "Update school error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to update school."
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
          <span className={styles.eyebrow}>
            School Management
          </span>

          <h1 className={styles.title}>
            Edit School
          </h1>

          <p className={styles.subtitle}>
            Update school information.
          </p>
        </div>
      </div>

      {/* ========================================
          FORM
      ======================================== */}

      <SchoolForm
        school={school}
        onSubmit={handleSubmit}
        onCancel={() =>
          navigate("/dashboard/schools")
        }
      />

    </div>
  );
}

export default EditSchool;

