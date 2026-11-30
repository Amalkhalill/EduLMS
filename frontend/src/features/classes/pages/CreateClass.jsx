import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../auth/context/AuthContext";
import useSchools from "../../school/hooks/useSchools";
import useClasses from "../hooks/useClasses";
import ClassForm from "../components/ClassForm";

import styles from "./CreateClass.module.css";

function CreateClass() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";
  const { schools = [], loading: schoolsLoading } = useSchools({ enabled: isSuperAdmin });
  const navigate = useNavigate();

  const { addClass } = useClasses();

  // ============================================
  // CREATE CLASS
  // ============================================

  const handleSubmit = async (classData) => {
    try {
      await addClass(classData);

      toast.success(
        "Class created successfully."
      );

      navigate("/dashboard/classes");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to create class."
      );

      // Keep the user on this page if creation fails.
      throw error;
    }
  };

  // ============================================
  // CANCEL
  // ============================================

  const handleCancel = () => {
    navigate("/dashboard/classes");
  };

  // ============================================
  // PAGE
  // ============================================

  return (
    <div className={styles.page}>
      {/* ========================================
          PAGE HEADER
      ======================================== */}

      <div className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleCancel}
        >
          <span className={styles.backArrow}>
            ←
          </span>

          Back to Classes
        </button>

        <div className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>
              CLASS MANAGEMENT
            </p>

            <h1 className={styles.title}>
              Create Class
            </h1>

            <p className={styles.subtitle}>
              Create a new class and add its basic
              information.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================
          FORM
      ======================================== */}

      <div className={styles.formSection}>
        <div className={styles.formHeader}>
          <div>
            <h2 className={styles.formTitle}>
              Class Information
            </h2>

            <p className={styles.formDescription}>
              Enter the class name and class code
              below.
            </p>
          </div>
        </div>

        <ClassForm
          showSchool={isSuperAdmin}
          schools={schools.filter((school) => school.status === "active")}
          loadingSchools={schoolsLoading}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}

export default CreateClass;

// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";

// import useClasses from "../hooks/useClasses";
// import ClassForm from "../components/ClassForm";

// import styles from "./CreateClass.module.css";

// function CreateClass() {
//   const navigate = useNavigate();

//   const { addClass } = useClasses();

//   // ============================================
//   // CREATE CLASS
//   // ============================================

//   const handleSubmit = async (classData) => {
//     try {
//       await addClass(classData);

//       toast.success(
//         "Class created successfully."
//       );

//       navigate("/dashboard/classes");
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//           "Failed to create class."
//       );

//       // Important:
//       // Do not navigate when API request fails.
//       // User stays on this page so they can fix
//       // the form or try again.
//       throw error;
//     }
//   };

//   // ============================================
//   // CANCEL
//   // ============================================

//   const handleCancel = () => {
//     navigate("/dashboard/classes");
//   };

//   // ============================================
//   // PAGE
//   // ============================================

//   return (
//     <div className={styles.page}>
//       {/* ========================================
//           PAGE HEADER
//       ======================================== */}

//       <div className={styles.header}>
//         <div>
//           <button
//             type="button"
//             className={styles.backButton}
//             onClick={handleCancel}
//           >
//             ← Back to Classes
//           </button>

//           <h1 className={styles.title}>
//             Create Class
//           </h1>

//           <p className={styles.subtitle}>
//             Create a new class and assign its basic
//             information.
//           </p>
//         </div>
//       </div>

//       {/* ========================================
//           FORM
//       ======================================== */}

//       <div className={styles.formCard}>
//         <ClassForm
//           onSubmit={handleSubmit}
//           onCancel={handleCancel}
//         />
//       </div>
//     </div>
//   );
// }

// export default CreateClass;

