import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { getClasses } from "../../../api/classApi";
import { getSubjects } from "../../../api/subjectApi";
import { getUsers } from "../../../api/userApi";

import useClassSubjects from "../hook/useClassSubjects";
import ClassSubjectForm from "../components/ClassSubjectForm";

import styles from "./CreateClassSubject.module.css";
import Loader from "../../../components/common/Loader";

function CreateClassSubject() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { addClassSubject } = useClassSubjects();

    const [selectedClass, setSelectedClass] = useState(null);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =====================================================
    // LOAD DATA
    // =====================================================

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    classesResponse,
                    subjectsResponse,
                    usersResponse,
                ] = await Promise.all([
                    getClasses(),
                    getSubjects(),
                    getUsers(),
                ]);

                const classes = classesResponse.data || [];
                const allSubjects = subjectsResponse.data || [];
                const users = usersResponse.data || [];

                // Find selected class
                const currentClass = classes.find(
                    (classItem) =>
                        String(classItem.id) === String(id)
                );

                if (!currentClass) {
                    throw new Error("Class not found.");
                }

                setSelectedClass(currentClass);

                const schoolId = currentClass.schoolId;

                // Active subjects of same school
                const activeSubjects = allSubjects.filter(
                    (subject) =>
                        subject.status === "active" &&
                        String(subject.schoolId) ===
                        String(schoolId)
                );

                // Active teachers of same school
                const activeTeachers = users.filter(
                    (user) =>
                        user.role === "teacher" &&
                        user.isActive === true &&
                        String(user.schoolId) ===
                        String(schoolId)
                );

                setSubjects(activeSubjects);
                setTeachers(activeTeachers);
            } catch (error) {
                console.error(
                    "Create class subject error:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Failed to load data."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // =====================================================
    // SUBMIT
    // =====================================================

    const handleSubmit = async (formData) => {
        try {
            const response = await addClassSubject(
                formData
            );


            const enrolled = response.data?.enrolledStudents ?? 0;

            toast.success(
                `${response.message || "Subject and teacher assigned successfully."}${enrolled > 0 ? ` ${enrolled} student(s) were enrolled automatically.` : ""
                }`
            );
            // toast.success(
            //     response.message ||
            //         "Subject and teacher assigned successfully."
            // );

            navigate("/dashboard/class-subjects");
        } catch (error) {
            console.error(
                "Create class subject error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                "Failed to assign subject and teacher."
            );
        }
    };

    // =====================================================
    // CANCEL
    // =====================================================

    const handleCancel = () => {
        navigate("/dashboard/class-subjects");
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return <Loader />
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error) {
        return (
            <div className={styles.errorState}>
                {error}
            </div>
        );
    }

    // =====================================================
    // FORM
    // =====================================================

    return (
        <ClassSubjectForm
            selectedClass={selectedClass}
            subjects={subjects}
            teachers={teachers}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
        />
    );
}

export default CreateClassSubject;