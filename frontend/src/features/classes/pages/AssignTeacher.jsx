import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";
import { toast } from "react-toastify";

import useClasses from "../hooks/useClasses";
import useClass from "../hooks/useClass";
import useUsers from "../../users/hook/useUsers";

import Loader from "../../../components/common/Loader";

import styles from "./AssignTeacher.module.css";

function AssignTeacher() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ============================================
  // GET SINGLE CLASS
  // ============================================

  const {
    classRecord,
    loading: classLoading,
    error: classError,
  } = useClass(id);

  // ============================================
  // GET USERS
  // ============================================

  const {
    users,
    loading: usersLoading,
    error: usersError,
  } = useUsers();

  // ============================================
  // ASSIGN TEACHER
  // ============================================

  const { assign } = useClasses();

  // ============================================
  // FORM STATE
  // ============================================

  const [selectedTeacher, setSelectedTeacher] =
    useState("");

  const [assigning, setAssigning] =
    useState(false);

  // ============================================
  // FILTER TEACHERS
  // ============================================

   const teachers = users.filter(
    (candidate) =>
      candidate.role === "teacher" &&
      candidate.isActive === true &&
      candidate.isVerified === true &&
      String(candidate.schoolId) === String(classRecord?.schoolId)
  );

  // ============================================
  // SET CURRENT TEACHER
  // ============================================

  useEffect(() => {
    if (classRecord) {
      setSelectedTeacher(
        classRecord.teacherId || ""
      );
    }
  }, [classRecord]);

  // ============================================
  // ASSIGN TEACHER
  // ============================================

  const handleAssign = async (event) => {
    event.preventDefault();

    if (!selectedTeacher) {
      toast.error("Please select a teacher.");
      return;
    }

    try {
      setAssigning(true);

      await assign(id, selectedTeacher);

      toast.success(
        "Teacher assigned successfully."
      );

      navigate("/dashboard/classes");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to assign teacher."
      );
    } finally {
      setAssigning(false);
    }
  };

  // ============================================
  // CANCEL
  // ============================================

  const handleCancel = () => {
    navigate("/dashboard/classes");
  };

  // ============================================
  // LOADING
  // ============================================

  if (classLoading || usersLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.stateCard}>
          <Loader />
        </div>
      </div>
    );
  }

  // ============================================
  // ERROR
  // ============================================

  if (
    classError ||
    usersError ||
    !classRecord
  ) {
    return (
      <div className={styles.page}>
        <div className={styles.errorCard}>
          <h2>
            Unable to load class
          </h2>

          <p>
            {classError ||
              usersError ||
              "The requested class could not be found."}
          </p>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleCancel}
          >
            ← Back to Classes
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
          HEADER
      ======================================== */}

      <div className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleCancel}
        >
          ← Back to Classes
        </button>

        <h1 className={styles.title}>
         Assign Class Teacher
        </h1>

        <p className={styles.subtitle}>
          The class teacher is the overall in-charge of this class. Subject teachers are assigned separately from "Assign Subject".
        </p>
      </div>

      {/* ========================================
          ASSIGN CARD
      ======================================== */}

      <div className={styles.card}>

        <div className={styles.classInfo}>
          <span className={styles.infoLabel}>
            Class
          </span>

          <h2 className={styles.className}>
            {classRecord.name}
          </h2>

          <span className={styles.classCode}>
            Code: {classRecord.code}
          </span>
        </div>

        <form
          className={styles.form}
          onSubmit={handleAssign}
        >
          <div className={styles.field}>

            <label
              htmlFor="teacher"
              className={styles.label}
            >
              Teacher
            </label>

            <select
              id="teacher"
              className={styles.select}
              value={selectedTeacher}
              onChange={(event) =>
                setSelectedTeacher(
                  event.target.value
                )
              }
              disabled={assigning}
            >
              <option value="">
                Select Teacher
              </option>

              {teachers.map((teacher) => (
                <option
                  key={teacher.id}
                  value={teacher.id}
                >
                  {teacher.firstName}{" "}
                  {teacher.lastName}
                </option>
              ))}
            </select>

            {teachers.length === 0 && (
              <p className={styles.helperText}>
                No active and verified teachers
                are available.
              </p>
            )}

          </div>

          <div className={styles.actions}>

            <button
              type="submit"
              className={styles.primaryButton}
              disabled={
                assigning ||
                teachers.length === 0
              }
            >
              {assigning
                ? "Assigning..."
                : "Assign Teacher"}
            </button>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={handleCancel}
              disabled={assigning}
            >
              Cancel
            </button>

          </div>
        </form>

      </div>
    </div>
  );
}

export default AssignTeacher;