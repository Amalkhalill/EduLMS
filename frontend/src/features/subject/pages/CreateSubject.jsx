import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { useAuth } from "../../auth/context/AuthContext";

import { getSchools } from "../../../api/schoolApi";
import useSubjects from "../hook/useSubjects";
import SubjectForm from "../components/SubjectForm";

import styles from "./CreateSubject.module.css";

function CreateSubject() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const { addSubject } = useSubjects();

  const [schools, setSchools] = useState([]);
  const [loadingSchools, setLoadingSchools] = useState(false);

  // ============================================
  // GET SCHOOLS
  // Only Super Admin needs all schools
  // ============================================

  useEffect(() => {
    // Admin, Teacher and Student do not need
    // the schools list.
    if (user?.role !== "super_admin") {
      return;
    }

    const fetchSchools = async () => {
      try {
        setLoadingSchools(true);

        const response = await getSchools();

        setSchools(response.data || []);
      } catch (error) {
        console.error(
          "Failed to load schools:",
          error
        );

        toast.error(
          error.response?.data?.message ||
            "Failed to load schools."
        );
      } finally {
        setLoadingSchools(false);
      }
    };

    fetchSchools();
  }, [user?.role]);

  // ============================================
  // CREATE SUBJECT
  // ============================================

  const handleSubmit = async (schoolData) => {
    try {
      await addSubject(schoolData);

      toast.success(
        "Subject created successfully."
      );

      navigate("/dashboard/subjects");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to create subject."
      );

      throw error;
    }
  };

  // ============================================
  // CANCEL
  // ============================================

  const handleCancel = () => {
    navigate("/dashboard/subjects");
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
        <div>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleCancel}
          >
            ← Back to Subjects
          </button>

          <h1 className={styles.title}>
            Create Subject
          </h1>

          <p className={styles.subtitle}>
            Create a new subject and add its
            basic information.
          </p>
        </div>
      </div>

      {/* ========================================
          FORM
      ======================================== */}

      <div className={styles.formCard}>
        <SubjectForm
          schools={schools}
          loadingSchools={loadingSchools}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}

export default CreateSubject;

// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";

// import { getSchools } from "../../../api/schoolApi";
// import useSubjects from "../hook/useSubjects";
// import SubjectForm from "../components/SubjectForm";

// import styles from "./CreateSubject.module.css";

// function CreateSubject() {
//   const navigate = useNavigate();

//   const { addSubject } = useSubjects();

//   const [schools, setSchools] = useState([]);
//   const [loadingSchools, setLoadingSchools] = useState(false);

//   // ============================================
//   // GET SCHOOLS
//   // ============================================

//   useEffect(() => {
//     const fetchSchools = async () => {
//       try {
//         setLoadingSchools(true);

//         const response = await getSchools();

//         setSchools(response.data || []);
//       } catch (error) {
//         console.error("Failed to load schools:", error);

//         toast.error(
//           error.response?.data?.message ||
//             "Failed to load schools."
//         );
//       } finally {
//         setLoadingSchools(false);
//       }
//     };

//     fetchSchools();
//   }, []);

//   // ============================================
//   // CREATE SUBJECT
//   // ============================================

//   const handleSubmit = async (subjectData) => {
//     try {
//       await addSubject(subjectData);

//       toast.success(
//         "Subject created successfully."
//       );

//       navigate("/dashboard/subjects");
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//           "Failed to create subject."
//       );

//       throw error;
//     }
//   };

//   // ============================================
//   // CANCEL
//   // ============================================

//   const handleCancel = () => {
//     navigate("/dashboard/subjects");
//   };

//   // ============================================
//   // PAGE
//   // ============================================

//   return (
//     <div className={styles.page}>
//       <div className={styles.header}>
//         <div>
//           <button
//             type="button"
//             className={styles.backButton}
//             onClick={handleCancel}
//           >
//             ← Back to Subjects
//           </button>

//           <h1 className={styles.title}>
//             Create Subject
//           </h1>

//           <p className={styles.subtitle}>
//             Create a new subject and add its
//             basic information.
//           </p>
//         </div>
//       </div>

//       <div className={styles.formCard}>
//         <SubjectForm
//           schools={schools}
//           loadingSchools={loadingSchools}
//           onSubmit={handleSubmit}
//           onCancel={handleCancel}
//         />
//       </div>
//     </div>
//   );
// }

// export default CreateSubject;
