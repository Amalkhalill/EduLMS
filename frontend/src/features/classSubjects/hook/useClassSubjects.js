import { useEffect, useState } from "react";

import {
  getClassSubjects,
  createClassSubject,
  changeClassSubjectTeacher,
  removeClassSubjectTeacher,
  activateClassSubject,
} from "../../../api/classSubjectApi";

function useClassSubjects() {
  const [classSubjects, setClassSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ============================================
  // GET CLASS SUBJECTS
  // ============================================

  const fetchClassSubjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getClassSubjects();

      setClassSubjects(response.data || []);
    } catch (error) {
      console.error("Class subjects error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load class subjects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassSubjects();
  }, []);

  // ============================================
  // CREATE CLASS SUBJECT
  // Class + Subject + Teacher
  // ============================================

  const addClassSubject = async (classSubjectData) => {
    const response = await createClassSubject(
      classSubjectData
    );

    await fetchClassSubjects();

    return response;
  };

  // ============================================
  // CHANGE TEACHER
  // ============================================

  const changeTeacher = async (id, teacherId) => {
    const response = await changeClassSubjectTeacher(
      id,
      teacherId
    );

    await fetchClassSubjects();

    return response;
  };

  // ============================================
  // REMOVE TEACHER
  // ============================================

  const removeTeacher = async (id) => {
    const response = await removeClassSubjectTeacher(id);

    await fetchClassSubjects();

    return response;
  };

  // ============================================
  // ACTIVATE
  // ============================================

  const activate = async (id) => {
    const response = await activateClassSubject(id);

    await fetchClassSubjects();

    return response;
  };

  return {
    classSubjects,
    loading,
    error,
    addClassSubject,
    changeTeacher,
    removeTeacher,
    activate,
    refetch: fetchClassSubjects,
  };
}

export default useClassSubjects;