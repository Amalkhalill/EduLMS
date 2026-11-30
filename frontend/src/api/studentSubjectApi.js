import axiosInstance from "./axios";

// =====================================================
// ENROLL STUDENT IN SUBJECT
// =====================================================

export const enrollStudent = async (enrollmentData) => {
    const { data } = await axiosInstance.post(
        "/student-subjects",
        enrollmentData
    );

    return data;
};

// =====================================================
// GET STUDENT SUBJECTS
// =====================================================

export const getStudentSubjects = async (studentId) => {
    const { data } = await axiosInstance.get(
        `/student-subjects/student/${studentId}`
    );

    return data;
};

// =====================================================
// REMOVE STUDENT FROM SUBJECT
// =====================================================

export const removeStudentSubject = async (
    studentId,
    classSubjectId
) => {
    const { data } = await axiosInstance.delete(
        `/student-subjects/${studentId}/${classSubjectId}`
    );

    return data;
};


export const bulkEnrollStudents = async (body) => {
  const { data } = await axiosInstance.post("/student-subjects/bulk", body);
  return data;
};