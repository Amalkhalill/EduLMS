import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getUserById } from "../../../api/userApi";
import { useAuth } from "../../auth/context/AuthContext";
import useStudentSubjects from "../hook/useStudentSubjects";
import StudentSubjectTable from "../components/StudentSubjectTable";
import Loader from "../../../components/common/Loader";

import styles from "./StudentSubjects.module.css";

function StudentSubjects() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { studentSubjects, loading, error, removeStudent } = useStudentSubjects(studentId);

  const studentQuery = useQuery({
    queryKey: ["users", "detail", studentId],
    queryFn: () => getUserById(studentId),
  });

  const student = studentQuery.data?.data;

  if (loading || studentQuery.isPending) return <Loader />;

  if (studentQuery.isError || !student) {
    return (
      <div className={styles.errorState}>
        {studentQuery.error?.response?.data?.message || "Student not found."}
      </div>
    );
  }

  if (error) return <div className={styles.errorState}>{error}</div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Student Subjects</h1>

          <p>
            {student.firstName} {student.lastName}
            {student.class?.name ? ` — ${student.class.name}` : ""}
            {user?.role === "teacher"
              ? ". You see only the subjects you teach."
              : ". Manage enrolled subjects."}
          </p>
        </div>

        <button
          type="button"
          className={styles.createButton}
          onClick={() => navigate(`/dashboard/students/${studentId}/subjects/enroll`)}
        >
          Enroll Student
        </button>
      </div>

      <StudentSubjectTable
        studentSubjects={studentSubjects}
        onRemove={(sid, classSubjectId) => removeStudent(sid, classSubjectId)}
      />
    </div>
  );
}

export default StudentSubjects;


// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { toast } from "react-toastify";

// import { getUsers } from "../../../api/userApi";
// import { getClassSubjects } from "../../../api/classSubjectApi";

// import useStudentSubjects from "../hook/useStudentSubjects";
// import StudentSubjectTable from "../components/StudentSubjectTable";

// import styles from "./StudentSubjects.module.css";

// function StudentSubjects() {
//     const { studentId } = useParams();
//     const navigate = useNavigate();

//     const {
//         studentSubjects,
//         loading: subjectsLoading,
//         error: subjectsError,
//         removeStudent,
//     } = useStudentSubjects(studentId);

//     const [student, setStudent] = useState(null);
//     const [loadingData, setLoadingData] = useState(true);

//     useEffect(() => {
//         const fetchStudent = async () => {
//             try {
//                 setLoadingData(true);

//                 const response = await getUsers();

//                 const users = response.data || [];

//                 const currentStudent = users.find(
//                     (user) =>
//                         String(user.id) ===
//                         String(studentId) &&
//                         user.role === "student"
//                 );

//                 if (!currentStudent) {
//                     throw new Error(
//                         "Student not found."
//                     );
//                 }
                
//                 setStudent(currentStudent);
//  console.log("here is umamababy",currentStudent)
//             } catch (error) {
//                 console.error(
//                     "Student error:",
//                     error
//                 );

//                 toast.error(
//                     error.response?.data?.message ||
//                     error.message ||
//                     "Failed to load student."
//                 );
//             } finally {
//                 setLoadingData(false);
//             }
//         };

//         fetchStudent();
//     }, [studentId]);

//     const handleRemove = async (
//         studentId,
//         classSubjectId
//     ) => {
//         return await removeStudent(
//             studentId,
//             classSubjectId
//         );
//     };

//     if (loadingData || subjectsLoading) {
//         return (
//             <div className={styles.loadingState}>
//                 Loading student subjects...
//             </div>
//         );
//     }

//     if (subjectsError) {
//         return (
//             <div className={styles.errorState}>
//                 {subjectsError}
//             </div>
//         );
//     }

//     if (!student) {
//         return (
//             <div className={styles.errorState}>
//                 Student not found.
//             </div>
//         );
//     }

//     return (
//         <div className={styles.page}>
//             {/* HEADER */}

//             <div className={styles.header}>
//                 <div>
//                     <h1>Student Subjects</h1>

//                     <p>
//                         {student.firstName}{" "}
//                         {student.lastName}
//                         {" — "}
//                         Manage enrolled subjects.
//                     </p>
//                 </div>

//                 <button
//                     type="button"
//                     className={styles.createButton}
//                     onClick={() =>
//                         navigate(
//                             `/dashboard/students/${studentId}/subjects/enroll`
//                         )
//                     }
//                 >
//                     Enroll Student
//                 </button>
//             </div>

//             {/* TABLE */}

//             <StudentSubjectTable
//                 studentSubjects={studentSubjects}
//                 onRemove={handleRemove}
//             />
//         </div>
//     );
// }

// export default StudentSubjects;