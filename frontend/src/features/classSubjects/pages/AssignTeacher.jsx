// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { toast } from "react-toastify";

// import { getClasses } from "../../../api/classApi";
// import { getSubjects } from "../../../api/subjectApi";
// import { getUsers } from "../../../api/userApi";

// import useClassSubjects from "../hook/useClassSubjects";

// import styles from "./AssignTeacher.module.css";

// function AssignTeacher() {
//     const navigate = useNavigate();
//     const { id } = useParams();

//     const { addClassSubject } = useClassSubjects();

//     const [selectedClass, setSelectedClass] = useState(null);
//     const [subjects, setSubjects] = useState([]);
//     const [teachers, setTeachers] = useState([]);

//     const [formData, setFormData] = useState({
//         classId: id || "",
//         subjectId: "",
//         teacherId: "",
//     });

//     const [loading, setLoading] = useState(true);
//     const [submitting, setSubmitting] = useState(false);
//     const [error, setError] = useState("");

//     // =====================================================
//     // LOAD CLASS, SUBJECTS & TEACHERS
//     // =====================================================

//     useEffect(() => {
//         const fetchData = async () => {
//             try {
//                 setLoading(true);
//                 setError("");

//                 const [
//                     classesResponse,
//                     subjectsResponse,
//                     usersResponse,
//                 ] = await Promise.all([
//                     getClasses(),
//                     getSubjects(),
//                     getUsers(),
//                 ]);

//                 const classData = classesResponse.data || [];
//                 const subjectData = subjectsResponse.data || [];
//                 const userData = usersResponse.data || [];

//                 // Find class from URL
//                 const currentClass = classData.find(
//                     (classItem) =>
//                         String(classItem.id) === String(id)
//                 );

//                 if (!currentClass) {
//                     throw new Error("Class not found.");
//                 }

//                 setSelectedClass(currentClass);

//                 const schoolId = currentClass.schoolId;

//                 // Only active subjects of this class's school
//                 setSubjects(
//                     subjectData.filter(
//                         (subject) =>
//                             subject.status === "active" &&
//                             String(subject.schoolId) ===
//                                 String(schoolId)
//                     )
//                 );

//                 // Only active teachers of this class's school
//                 setTeachers(
//                     userData.filter(
//                         (user) =>
//                             user.role === "teacher" &&
//                             user.isActive === true &&
//                             String(user.schoolId) ===
//                                 String(schoolId)
//                     )
//                 );
//             } catch (error) {
//                 console.error(
//                     "Assign teacher data error:",
//                     error
//                 );

//                 setError(
//                     error.response?.data?.message ||
//                         error.message ||
//                         "Failed to load assignment data."
//                 );
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchData();
//     }, [id]);

//     // =====================================================
//     // HANDLE CHANGE
//     // =====================================================

//     const handleChange = (event) => {
//         const { name, value } = event.target;

//         setFormData((prev) => ({
//             ...prev,
//             [name]: value,
//         }));
//     };

//     // =====================================================
//     // SUBMIT
//     // =====================================================

//     const handleSubmit = async (event) => {
//         event.preventDefault();

//         if (
//             !formData.classId ||
//             !formData.subjectId ||
//             !formData.teacherId
//         ) {
//             toast.error(
//                 "Please select subject and teacher."
//             );
//             return;
//         }

//         try {
//             setSubmitting(true);

//             const response = await addClassSubject({
//                 classId: formData.classId,
//                 subjectId: formData.subjectId,
//                 teacherId: formData.teacherId,
//             });

//             toast.success(
//                 response.message ||
//                     "Subject and teacher assigned successfully."
//             );

//             navigate("/dashboard/classes");
//         } catch (error) {
//             console.error(
//                 "Create class subject error:",
//                 error
//             );

//             toast.error(
//                 error.response?.data?.message ||
//                     "Failed to assign subject and teacher."
//             );
//         } finally {
//             setSubmitting(false);
//         }
//     };

//     // =====================================================
//     // LOADING
//     // =====================================================

//     if (loading) {
//         return (
//             <div className={styles.loadingState}>
//                 Loading assignment data...
//             </div>
//         );
//     }

//     // =====================================================
//     // ERROR
//     // =====================================================

//     if (error) {
//         return (
//             <div className={styles.errorState}>
//                 {error}
//             </div>
//         );
//     }

//     // =====================================================
//     // UI
//     // =====================================================

//     return (
//         <div className={styles.assignPage}>
//             <div className={styles.assignCard}>

//                 {/* HEADER */}

//                 <div className={styles.header}>
//                     <h1>Assign Subject & Teacher</h1>

//                     <p>
//                         Assign a subject and teacher to this class.
//                     </p>
//                 </div>

//                 {/* FORM */}

//                 <form
//                     className={styles.form}
//                     onSubmit={handleSubmit}
//                 >

//                     {/* SELECTED CLASS */}

//                     <div className={styles.formGroup}>
//                         <label>Class</label>

//                         <div className={styles.readOnlyField}>
//                             {selectedClass?.name}

//                             {selectedClass?.code &&
//                                 ` (${selectedClass.code})`}
//                         </div>
//                     </div>

//                     {/* SUBJECT */}

//                     <div className={styles.formGroup}>
//                         <label htmlFor="subjectId">
//                             Subject
//                         </label>

//                         <select
//                             id="subjectId"
//                             name="subjectId"
//                             value={formData.subjectId}
//                             onChange={handleChange}
//                             required
//                         >
//                             <option value="">
//                                 Select Subject
//                             </option>

//                             {subjects.map((subject) => (
//                                 <option
//                                     key={subject.id}
//                                     value={subject.id}
//                                 >
//                                     {subject.name}

//                                     {subject.code &&
//                                         ` (${subject.code})`}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     {/* TEACHER */}

//                     <div className={styles.formGroup}>
//                         <label htmlFor="teacherId">
//                             Teacher
//                         </label>

//                         <select
//                             id="teacherId"
//                             name="teacherId"
//                             value={formData.teacherId}
//                             onChange={handleChange}
//                             required
//                         >
//                             <option value="">
//                                 Select Teacher
//                             </option>

//                             {teachers.map((teacher) => (
//                                 <option
//                                     key={teacher.id}
//                                     value={teacher.id}
//                                 >
//                                     {teacher.firstName}{" "}
//                                     {teacher.lastName}

//                                     {teacher.email &&
//                                         ` — ${teacher.email}`}
//                                 </option>
//                             ))}
//                         </select>
//                     </div>

//                     {/* ACTIONS */}

//                     <div className={styles.actions}>

//                         <button
//                             type="button"
//                             className={styles.cancelButton}
//                             onClick={() =>
//                                 navigate(
//                                     "/dashboard/classes"
//                                 )
//                             }
//                             disabled={submitting}
//                         >
//                             Cancel
//                         </button>

//                         <button
//                             type="submit"
//                             className={styles.submitButton}
//                             disabled={submitting}
//                         >
//                             {submitting
//                                 ? "Assigning..."
//                                 : "Assign Subject & Teacher"}
//                         </button>

//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// }

// export default AssignTeacher;