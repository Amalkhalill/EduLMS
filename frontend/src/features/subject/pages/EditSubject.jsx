import { useEffect, useState } from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import { toast } from "react-toastify";

import { useAuth } from "../../auth/context/AuthContext";

import useSubjects from "../hook/useSubjects";
import SubjectForm from "../components/SubjectForm";

import {
  getSubjectById,
} from "../../../api/subjectApi";

import {
  getSchools,
} from "../../../api/schoolApi";
import Loader from "../../../components/common/Loader";

import styles from "./EditSubject.module.css";

function EditSubject() {
  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const { editSubject } = useSubjects();

  const [subject, setSubject] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // ============================================
  // SCHOOLS
  // ============================================

  const [schools, setSchools] = useState([]);

  const [
    loadingSchools,
    setLoadingSchools,
  ] = useState(false);

  // ============================================
  // GET SUBJECT BY ID
  // ============================================

  useEffect(() => {
    const fetchSubject = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await getSubjectById(id);

        setSubject(response.data);
      } catch (error) {
        console.error(
          "Failed to load subject:",
          error
        );

        const message =
          error.response?.data?.message ||
          "Failed to load subject.";

        setError(message);

        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchSubject();
  }, [id]);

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

        const response =
          await getSchools();

        setSchools(
          response.data || []
        );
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
  // UPDATE SUBJECT
  // ============================================

  const handleSubmit = async (
    subjectData
  ) => {
    try {
      await editSubject(
        id,
        subjectData
      );

      toast.success(
        "Subject updated successfully."
      );

      navigate("/dashboard/subjects");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update subject."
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
  // LOADING
  // ============================================

  if (loading) {
    return <Loader/>
    // return (
    //   <div className={styles.page}>
    //     <div className={styles.stateCard}>
    //       <div className={styles.spinner} />

    //       <p>
    //         Loading subject information...
    //       </p>
    //     </div>
    //   </div>
    // );
  }

  // ============================================
  // ERROR
  // ============================================

  if (error || !subject) {
    return (
      <div className={styles.page}>
        <div className={styles.errorCard}>
          <h2>
            Unable to load subject
          </h2>

          <p>
            {error ||
              "The requested subject could not be found."}
          </p>

          <button
            type="button"
            className={styles.backButton}
            onClick={handleCancel}
          >
            ← Back to Subjects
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
          ← Back to Subjects
        </button>

        <h1 className={styles.title}>
          Edit Subject
        </h1>

        <p className={styles.subtitle}>
          Update the information for{" "}
          <strong>
            {subject.name}
          </strong>.
        </p>
      </div>

      {/* ========================================
          FORM
      ======================================== */}

      <div className={styles.formCard}>
        <SubjectForm
          subject={subject}
          schools={schools}
          loadingSchools={loadingSchools}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
}

export default EditSubject;


// import { useEffect, useState } from "react";

// import {
// useNavigate,
// useParams,
// } from "react-router-dom";

// import { toast } from "react-toastify";

// import useSubjects from "../hook/useSubjects";
// import SubjectForm from "../components/SubjectForm";

// import {
// getSubjectById,
// } from "../../../api/subjectApi";

// import {
// getSchools,
// } from "../../../api/schoolApi";

// import styles from "./EditSubject.module.css";

// function EditSubject() {
// const { id } = useParams();

// const navigate = useNavigate();

// const { editSubject } = useSubjects();

// const [subject, setSubject] =
// useState(null);

// const [loading, setLoading] =
// useState(true);

// const [error, setError] =
// useState("");

// // ============================================
// // SCHOOLS
// // ============================================

// const [schools, setSchools] =
// useState([]);

// const [
// loadingSchools,
// setLoadingSchools,
// ] = useState(false);

// // ============================================
// // GET SUBJECT BY ID
// // ============================================

// useEffect(() => {
// const fetchSubject = async () => {
// try {
// setLoading(true);
// setError("");


//     const response =
//       await getSubjectById(id);

//     setSubject(response.data);
//   } catch (error) {
//     console.error(
//       "Failed to load subject:",
//       error
//     );

//     const message =
//       error.response?.data?.message ||
//       "Failed to load subject.";

//     setError(message);

//     toast.error(message);
//   } finally {
//     setLoading(false);
//   }
// };

// fetchSubject();


// }, [id]);

// // ============================================
// // GET SCHOOLS
// // ============================================

// useEffect(() => {
// const fetchSchools = async () => {
// try {
// setLoadingSchools(true);


//     const response =
//       await getSchools();

//     setSchools(
//       response.data || []
//     );
//   } catch (error) {
//     console.error(
//       "Failed to load schools:",
//       error
//     );

//     toast.error(
//       error.response?.data?.message ||
//         "Failed to load schools."
//     );
//   } finally {
//     setLoadingSchools(false);
//   }
// };

// fetchSchools();


// }, []);

// // ============================================
// // UPDATE SUBJECT
// // ============================================

// const handleSubmit = async (
// subjectData
// ) => {
// try {
// await editSubject(
// id,
// subjectData
// );


//   toast.success(
//     "Subject updated successfully."
//   );

//   navigate("/dashboard/subjects");
// } catch (error) {
//   toast.error(
//     error.response?.data?.message ||
//       "Failed to update subject."
//   );

//   throw error;
// }


// };

// // ============================================
// // CANCEL
// // ============================================

// const handleCancel = () => {
// navigate("/dashboard/subjects");
// };

// // ============================================
// // LOADING
// // ============================================

// if (loading) {
// return ( <div className={styles.page}> <div
//        className={styles.stateCard}
//      > <div
//          className={styles.spinner}
//        />


//       <p>
//         Loading subject information...
//       </p>
//     </div>
//   </div>
// );


// }

// // ============================================
// // ERROR
// // ============================================

// if (error || !subject) {
// return ( <div className={styles.page}> <div
//        className={styles.errorCard}
//      > <h2>
// Unable to load subject </h2>


//       <p>
//         {error ||
//           "The requested subject could not be found."}
//       </p>

//       <button
//         type="button"
//         className={styles.backButton}
//         onClick={handleCancel}
//       >
//         ← Back to Subjects
//       </button>
//     </div>
//   </div>
// );


// }

// // ============================================
// // PAGE
// // ============================================

// return ( <div className={styles.page}>
// {/* ========================================
// HEADER
// ======================================== */}


//   <div className={styles.header}>
//     <button
//       type="button"
//       className={styles.backButton}
//       onClick={handleCancel}
//     >
//       ← Back to Subjects
//     </button>

//     <h1 className={styles.title}>
//       Edit Subject
//     </h1>

//     <p className={styles.subtitle}>
//       Update the information for{" "}
//       <strong>
//         {subject.name}
//       </strong>.
//     </p>
//   </div>

//   {/* ========================================
//       FORM
//   ======================================== */}

//   <div className={styles.formCard}>
//     <SubjectForm
//       subject={subject}
//       schools={schools}
//       loadingSchools={loadingSchools}
//       onSubmit={handleSubmit}
//       onCancel={handleCancel}
//     />
//   </div>
// </div>


// );
// }

// export default EditSubject;

