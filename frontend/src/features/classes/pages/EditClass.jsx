import {
  useNavigate,
  useParams,
} from "react-router-dom";
import { toast } from "react-toastify";

import useClasses from "../hooks/useClasses";
import useClass from "../hooks/useClass";

import ClassForm from "../components/ClassForm";

import Loader from "../../../components/common/Loader";

import styles from "./EditClass.module.css";

function EditClass() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ============================================
  // GET SINGLE CLASS
  // ============================================

  const {
    classRecord,
    loading,
    error,
  } = useClass(id);

  // ============================================
  // UPDATE CLASS
  // ============================================

  const { editClass } = useClasses();

  // ============================================
  // UPDATE HANDLER
  // ============================================

  const handleSubmit = async (classData) => {
    try {
      await editClass(id, classData);

      toast.success(
        "Class updated successfully."
      );

      navigate("/dashboard/classes");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update class."
      );

      // Keep the user on this page if update fails.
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

  if (error || !classRecord) {
    return (
      <div className={styles.page}>
        <div className={styles.errorCard}>
          <div className={styles.errorIcon}>
            !
          </div>

          <div>
            <h2>
              Unable to load class
            </h2>

            <p>
              {error ||
                "The requested class could not be found."}
            </p>
          </div>

          <button
            type="button"
            className={styles.errorBackButton}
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
              Edit Class
            </h1>

            <p className={styles.subtitle}>
              Update the information for this class.
            </p>
          </div>

          {/* <div className={styles.classBadge}>
            <span className={styles.badgeLabel}>
              Editing
            </span>

            <span className={styles.badgeValue}>
              {classRecord.name}
            </span>
          </div> */}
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
              Update the class name and class code
              below.
            </p>
          </div>
        </div>

        <ClassForm
          classRecord={classRecord}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}

export default EditClass;




// import {
//   useNavigate,
//   useParams,
// } from "react-router-dom";
// import { toast } from "react-toastify";

// import useClasses from "../hooks/useClasses";
// import useClass from "../hooks/useClass";

// import ClassForm from "../components/ClassForm";

// import Loader from "../../../components/common/Loader";

// import styles from "./EditClass.module.css";

// function EditClass() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   // ============================================
//   // GET SINGLE CLASS
//   // ============================================

//   const {
//     classRecord,
//     loading,
//     error,
//   } = useClass(id);

//   // ============================================
//   // UPDATE CLASS
//   // ============================================

//   const { editClass } = useClasses();

//   // ============================================
//   // UPDATE HANDLER
//   // ============================================

//   const handleSubmit = async (classData) => {
//     try {
//       await editClass(id, classData);

//       toast.success(
//         "Class updated successfully."
//       );

//       navigate("/dashboard/classes");
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//           "Failed to update class."
//       );

//       // Keep the user on this page if update fails.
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
//   // LOADING
//   // ============================================

//   if (loading) {
//     return (
//       <div className={styles.page}>
//         <div className={styles.stateCard}>
//           <Loader />
//         </div>
//       </div>
//     );
//   }

//   // ============================================
//   // ERROR
//   // ============================================

//   if (error || !classRecord) {
//     return (
//       <div className={styles.page}>
//         <div className={styles.errorCard}>

//           <h2>
//             Unable to load class
//           </h2>

//           <p>
//             {error ||
//               "The requested class could not be found."}
//           </p>

//           <button
//             type="button"
//             className={styles.backButton}
//             onClick={handleCancel}
//           >
//             ← Back to Classes
//           </button>

//         </div>
//       </div>
//     );
//   }

//   // ============================================
//   // PAGE
//   // ============================================

//   return (
//     <div className={styles.page}>

//       {/* ========================================
//           PAGE HEADER
//       ======================================== */}

//       <div className={styles.header}>

//         <button
//           type="button"
//           className={styles.backButton}
//           onClick={handleCancel}
//         >
//           ← Back to Classes
//         </button>

//         <h1 className={styles.title}>
//           Edit Class
//         </h1>

//         <p className={styles.subtitle}>
//           Update the information for{" "}
//           <strong>
//             {classRecord.name}
//           </strong>.
//         </p>

//       </div>

//       {/* ========================================
//           FORM
//       ======================================== */}

//       <div className={styles.formCard}>

//         <ClassForm
//           classRecord={classRecord}
//           onSubmit={handleSubmit}
//           onCancel={handleCancel}
//         />

//       </div>

//     </div>
//   );
// }

// export default EditClass;

