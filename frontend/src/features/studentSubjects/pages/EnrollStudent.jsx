import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { getUsers } from "../../../api/userApi";
import { getClassSubjects } from "../../../api/classSubjectApi";

import useStudentSubjects from "../hook/useStudentSubjects";
import StudentSubjectForm from "../components/StudentSubjectForm";

import styles from "./EnrollStudent.module.css";

function EnrollStudent() {
    const { studentId } = useParams();
    const navigate = useNavigate();

    const { addStudentSubject } =
        useStudentSubjects(studentId);

    const [student, setStudent] = useState(null);
    const [classSubjects, setClassSubjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    usersResponse,
                    classSubjectsResponse,
                ] = await Promise.all([
                    getUsers(),
                    getClassSubjects(),
                ]);

                const users =
                    usersResponse.data || [];

                const allClassSubjects =
                    classSubjectsResponse.data || [];
  console.log(allClassSubjects)
                // ==========================================
                // FIND STUDENT
                // ==========================================

                const currentStudent = users.find(
                    (user) =>
                        String(user.id) ===
                        String(studentId) &&
                        user.role === "student"
                );

                if (!currentStudent) {
                    throw new Error(
                        "Student not found."
                    );
                }

                setStudent(currentStudent);

                // ==========================================
                // FILTER ACTIVE CLASS SUBJECTS
                // ==========================================

                const availableClassSubjects =
                    allClassSubjects.filter(
                        (classSubject) =>
                            classSubject.status ===
                            "active" &&
                            String(
                                classSubject.class?.id
                            ) ===
                            String(
                                currentStudent.classId
                            )
                    );
                console.log("Current Student:", currentStudent);
                console.log("Student classId:", currentStudent.classId);

                console.log(
                    "All Class Subjects:",
                    allClassSubjects
                );

                console.log(
                    "Filtered Class Subjects:",
                    availableClassSubjects
                );

                setClassSubjects(
                    availableClassSubjects
                );
            } catch (error) {
                console.error(
                    "Enroll student data error:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Failed to load enrollment data."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [studentId]);

    // ==============================================
    // SUBMIT
    // ==============================================

    const handleSubmit = async (formData) => {
        try {
            const response =
                await addStudentSubject(formData);

            toast.success(
                response.message ||
                "Student enrolled successfully."
            );

            navigate(
                `/dashboard/students/${studentId}/subjects`
            );
        } catch (error) {
            console.error(
                "Enroll student error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Failed to enroll student."
            );
        }
    };

    // ==============================================
    // CANCEL
    // ==============================================

    const handleCancel = () => {
        navigate(
            `/dashboard/students/${studentId}/subjects`
        );
    };

    // ==============================================
    // LOADING
    // ==============================================

    if (loading) {
        return (
            <div className={styles.loadingState}>
                Loading enrollment data...
            </div>
        );
    }

    // ==============================================
    // ERROR
    // ==============================================

    if (error) {
        return (
            <div className={styles.errorState}>
                {error}
            </div>
        );
    }

    // ==============================================
    // FORM
    // ==============================================

    return (
        <StudentSubjectForm
            students={student ? [student] : []}
            classSubjects={classSubjects}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
        />
    );
}

export default EnrollStudent;