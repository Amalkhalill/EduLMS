import { useNavigate } from "react-router-dom";

import useAssignments from "../hook/useAssignments";
import AssignmentTable from "../components/AssignmentTable";

import styles from "./Assignments.module.css";
import Loader from "../../../components/common/Loader";
import { useAuth } from "../../auth/context/AuthContext";

function Assignments() {
  const navigate = useNavigate();
const { user } = useAuth();
  const {
    assignments,
    loading,
    error,
  } = useAssignments();

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return <Loader/>
    // return (
    //   <div className={styles.message}>
    //     Loading assignments...
    //   </div>
    // );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className={styles.error}>
        {error}
      </div>
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className={styles.page}>

      <div className={styles.header}>

        <div>
          <h1>Assignments</h1>

          <p>
            Manage and view your assignments.
          </p>
        </div>

       {user?.role !== "student" && (
  <button
    type="button"
    className={styles.createButton}
    onClick={() =>
      navigate("/dashboard/assignments/create")
    }
  >
    + Create Assignment
  </button>
)}

      </div>

      <AssignmentTable
        assignments={assignments}
      />

    </div>
  );
}

export default Assignments;

