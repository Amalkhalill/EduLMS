import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";
import { toast } from "react-toastify";

import useAssignments from "../hook/useAssignments";
import useAssignment from "../hook/useAssignment";

import styles from "./EditAssignment.module.css";

function EditAssignment() {
  const { id } = useParams();
  const navigate = useNavigate();

  // =====================================================
  // GET SINGLE ASSIGNMENT
  // =====================================================

  const {
    assignment,
    loading: assignmentLoading,
    error: assignmentError,
  } = useAssignment(id);

  // =====================================================
  // UPDATE ASSIGNMENT
  // =====================================================

  const {
    editAssignment,
    loading: updateLoading,
  } = useAssignments(false);

  // =====================================================
  // FORM DATA
  // =====================================================

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: "",
    totalMarks: "",
    status: "draft",
  });

  // =====================================================
  // LOAD ASSIGNMENT INTO FORM
  // =====================================================

  useEffect(() => {
    if (!assignment) return;

    setFormData({
      title: assignment.title || "",

      description:
        assignment.description || "",

      dueDate: assignment.dueDate
        ? assignment.dueDate.slice(0, 16)
        : "",

      totalMarks:
        assignment.totalMarks || "",

      status:
        assignment.status || "draft",
    });
  }, [assignment]);

  // =====================================================
  // SHOW LOAD ERROR
  // =====================================================

  useEffect(() => {
    if (assignmentError) {
      toast.error(assignmentError);
    }
  }, [assignmentError]);

  // =====================================================
  // HANDLE FORM CHANGE
  // =====================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // HANDLE SUBMIT
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await editAssignment(id, formData);

      toast.success(
        "Assignment updated successfully"
      );

      navigate(
        `/dashboard/assignments/${id}`
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update assignment"
      );
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (assignmentLoading && !assignment) {
    return (
      <div className={styles.message}>
        Loading assignment...
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (assignmentError && !assignment) {
    return (
      <div className={styles.message}>
        {assignmentError}
      </div>
    );
  }

  // =====================================================
  // NOT FOUND
  // =====================================================

  if (!assignment) {
    return (
      <div className={styles.message}>
        Assignment not found.
      </div>
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className={styles.page}>

      <div className={styles.header}>

        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate(
              `/dashboard/assignments/${id}`
            )
          }
        >
          ← Back to Assignment
        </button>

        <h1>Edit Assignment</h1>

        <p>
          Update assignment information.
        </p>

      </div>

      <form
        className={styles.form}
        onSubmit={handleSubmit}
      >

        {/* TITLE */}

        <div className={styles.formGroup}>

          <label htmlFor="title">
            Assignment Title
          </label>

          <input
            id="title"
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />

        </div>

        {/* DESCRIPTION */}

        <div className={styles.formGroup}>

          <label htmlFor="description">
            Description
          </label>

          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="5"
          />

        </div>

        {/* DUE DATE + TOTAL MARKS */}

        <div className={styles.formRow}>

          <div className={styles.formGroup}>

            <label htmlFor="dueDate">
              Due Date
            </label>

            <input
              id="dueDate"
              type="datetime-local"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
            />

          </div>

          <div className={styles.formGroup}>

            <label htmlFor="totalMarks">
              Total Marks
            </label>

            <input
              id="totalMarks"
              type="number"
              name="totalMarks"
              min="1"
              value={formData.totalMarks}
              onChange={handleChange}
              required
            />

          </div>

        </div>

        {/* STATUS */}

        <div className={styles.formGroup}>

          <label htmlFor="status">
            Status
          </label>

          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >

            <option value="draft">
              Draft
            </option>

            <option value="published">
              Published
            </option>

            <option value="closed">
              Closed
            </option>

          </select>

        </div>

        {/* ACTIONS */}

        <div className={styles.actions}>

          <button
            type="button"
            className={styles.cancelButton}
            onClick={() =>
              navigate(
                `/dashboard/assignments/${id}`
              )
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.updateButton}
            disabled={updateLoading}
          >
            {updateLoading
              ? "Updating..."
              : "Update Assignment"}
          </button>

        </div>

      </form>

    </div>
  );
}

export default EditAssignment;

