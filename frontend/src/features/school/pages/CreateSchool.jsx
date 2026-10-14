import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import useSchools from "../hooks/useSchools";
import SchoolForm from "../components/SchoolForm";

import styles from "./School.module.css";

function CreateSchool() {
  const navigate = useNavigate();

  const { addSchool } = useSchools();

  // ============================================
  // CREATE SCHOOL
  // ============================================

  const handleSubmit = async (schoolData) => {
    try {
      await addSchool(schoolData);

      toast.success("School created successfully.");

      navigate("/dashboard/schools");
    } catch (error) {
      console.error("Create school error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to create school."
      );
    }
  };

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
            Create School
          </h1>

          <p className={styles.subtitle}>
            Add a new school to the system.
          </p>
        </div>
      </div>

      {/* ========================================
          FORM
      ======================================== */}

      <SchoolForm
        onSubmit={handleSubmit}
        onCancel={() =>
          navigate("/dashboard/schools")
        }
      />

    </div>
  );
}

export default CreateSchool;

