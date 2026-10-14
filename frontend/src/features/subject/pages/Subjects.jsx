import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import useSubjects from "../hook/useSubjects";
import SubjectTable from "../components/SubjectTable";

import styles from "./Subjects.module.css";
import Loader from "../../../components/common/Loader";

function Subjects() {
const navigate = useNavigate();

const {
subjects,
loading,
error,
activate,
deactivate,
} = useSubjects();

// ============================================
// CREATE SUBJECT
// ============================================

const handleCreate = () => {
navigate("/dashboard/subjects/create");
};

// ============================================
// EDIT SUBJECT
// ============================================

const handleEdit = (subject) => {
navigate(
`/dashboard/subjects/${subject.id}/edit`
);
};

// ============================================
// ACTIVATE SUBJECT
// ============================================

const handleActivate = async (id) => {
try {
await activate(id);


  toast.success(
    "Subject activated successfully."
  );
} catch (error) {
  toast.error(
    error.response?.data?.message ||
      "Failed to activate subject."
  );
}


};

// ============================================
// DEACTIVATE SUBJECT
// ============================================

const handleDeactivate = async (id) => {
try {
await deactivate(id);


  toast.success(
    "Subject deactivated successfully."
  );
} catch (error) {
  toast.error(
    error.response?.data?.message ||
      "Failed to deactivate subject."
  );
}


};

// ============================================
// LOADING
// ============================================

if (loading) {

return <Loader/>

// //  <div className={styles.loading}>
// // Loading subjects... </div>
}

// ============================================
// ERROR
// ============================================

if (error) {
return ( <div className={styles.page}> <div className={styles.error}>
{error} </div> </div>
);
}

// ============================================
// PAGE
// ============================================

return ( <div className={styles.page}>
{/* ========================================
PAGE HEADER
======================================== */}


  <div className={styles.header}>
    <div className={styles.headerContent}>
      <h1 className={styles.title}>
        Subjects
      </h1>

      <p className={styles.subtitle}>
        Manage subjects and their status.
      </p>

      <p className={styles.total}>
        Total Subjects:{" "}
        <strong>{subjects.length}</strong>
      </p>
    </div>

    <button
      className={styles.addButton}
      type="button"
      onClick={handleCreate}
    >
      + Add Subject
    </button>
  </div>

  {/* ========================================
      SUBJECT TABLE
  ======================================== */}

  <div className={styles.tableSection}>
    <SubjectTable
      subjects={subjects}
      onEdit={handleEdit}
      onActivate={handleActivate}
      onDeactivate={handleDeactivate}
    />
  </div>
</div>


);
}

export default Subjects;
