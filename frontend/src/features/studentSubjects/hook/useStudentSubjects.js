import { useEffect, useState } from "react";

import {
    enrollStudent,
    getStudentSubjects,
    removeStudentSubject,
} from "../../../api/studentSubjectApi";

function useStudentSubjects(studentId) {
    const [studentSubjects, setStudentSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchStudentSubjects = async () => {
        if (!studentId) {
            setStudentSubjects([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const response =
                await getStudentSubjects(studentId);

            setStudentSubjects(response.data || []);
        } catch (error) {
            console.error(
                "Student subjects error:",
                error
            );

            setError(
                error.response?.data?.message ||
                    "Failed to load student subjects."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudentSubjects();
    }, [studentId]);

    // =====================================================
    // ENROLL STUDENT
    // =====================================================

    const addStudentSubject = async (enrollmentData) => {
        const response =
            await enrollStudent(enrollmentData);

        await fetchStudentSubjects();

        return response;
    };

    // =====================================================
    // REMOVE STUDENT FROM SUBJECT
    // =====================================================

    const removeStudent = async (
        studentId,
        classSubjectId
    ) => {
        const response =
            await removeStudentSubject(
                studentId,
                classSubjectId
            );

        await fetchStudentSubjects();

        return response;
    };

    return {
        studentSubjects,
        loading,
        error,
        addStudentSubject,
        removeStudent,
        refetch: fetchStudentSubjects,
    };
}

export default useStudentSubjects;