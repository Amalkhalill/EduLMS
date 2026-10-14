import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { getUsers } from "../../../api/userApi";

import useClassSubjects from "../hook/useClassSubjects";
import ClassSubjectTable from "../components/ClassSubjectTable";

import styles from "./ClassSubjects.module.css";
import Loader from "../../../components/common/Loader";

function ClassSubjects() {
    const navigate = useNavigate();

    const {
        classSubjects,
        loading: classSubjectsLoading,
        error: classSubjectsError,
        changeTeacher,
        removeTeacher,
        activate,
    } = useClassSubjects();

    const [teachers, setTeachers] = useState([]);
    const [teachersLoading, setTeachersLoading] = useState(true);

    // =====================================================
    // LOAD TEACHERS
    // =====================================================

    useEffect(() => {
        const fetchTeachers = async () => {
            try {
                setTeachersLoading(true);

                const response = await getUsers();

                const users = response.data || [];

                const activeTeachers = users.filter(
                    (user) =>
                        user.role === "teacher" &&
                        user.isActive === true
                );

                setTeachers(activeTeachers);
            } catch (error) {
                console.error(
                    "Teachers error:",
                    error
                );

                toast.error(
                    error.response?.data?.message ||
                        "Failed to load teachers."
                );
            } finally {
                setTeachersLoading(false);
            }
        };

        fetchTeachers();
    }, []);

    // =====================================================
    // FILTER TEACHERS BY SCHOOL
    // =====================================================

    const getTeachersForClassSubject = (
        classSubject
    ) => {
        const schoolId =
            classSubject.class?.schoolId;

        return teachers.filter(
            (teacher) =>
                String(teacher.schoolId) ===
                String(schoolId)
        );
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (
        classSubjectsLoading ||
        teachersLoading
    ) {
        
            return <Loader/>
        
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (classSubjectsError) {
        return (
            <div className={styles.errorState}>
                {classSubjectsError}
            </div>
        );
    }

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className={styles.page}>
            {/* HEADER */}

            <div className={styles.header}>
                <div>
                    <h1>Class Subjects</h1>

                    <p>
                        Manage subjects and teachers
                        assigned to classes.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.createButton}
                    onClick={() =>
                        navigate("/dashboard/classes")
                    }
                >
                    Assign Subject
                </button>
            </div>

            {/* TABLE */}

            <ClassSubjectTable
                classSubjects={classSubjects}
                getTeachersForClassSubject={
                    getTeachersForClassSubject
                }
                onChangeTeacher={changeTeacher}
                onRemoveTeacher={removeTeacher}
                onActivate={activate}
            />
        </div>
    );
}

export default ClassSubjects;