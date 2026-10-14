import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import useAssignments from "../hook/useAssignments";
import AssignmentForm from "../components/AssignmentForm";

import styles from "./CreateAssignment.module.css";

function CreateAssignment() {
  const navigate = useNavigate();

  const {
    addAssignment,
    loading,
  } = useAssignments(false);

  const handleSubmit = async (formData) => {
    try {
      await addAssignment(formData);

      toast.success(
        "Assignment created successfully"
      );

      navigate("/dashboard/assignments");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to create assignment"
      );
    }
  };

  return (
    <div className={styles.page}>

      <div className={styles.header}>

        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate("/dashboard/assignments")
          }
        >
          ← Back to Assignments
        </button>

        <h1>Create Assignment</h1>

        <p>
          Create a new assignment for a class subject.
        </p>

      </div>

      <AssignmentForm
        onSubmit={handleSubmit}
        loading={loading}
      />

    </div>
  );
}

export default CreateAssignment;

