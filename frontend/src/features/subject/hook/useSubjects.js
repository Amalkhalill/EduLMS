import { useEffect, useState } from "react";

import {
  getSubjects,
  createSubject,
  updateSubject,
  activateSubject,
  deactivateSubject,
} from "../../../api/subjectApi";

function useSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ============================================
  // GET SUBJECTS
  // ============================================

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getSubjects();

      setSubjects(response.data || []);
    } catch (error) {
      console.error("Subjects error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load subjects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // ============================================
  // CREATE SUBJECT
  // ============================================

  const addSubject = async (subjectData) => {
    const response = await createSubject(subjectData);

    await fetchSubjects();

    return response;
  };

  // ============================================
  // UPDATE SUBJECT
  // ============================================

  const editSubject = async (id, subjectData) => {
    const response = await updateSubject(
      id,
      subjectData
    );

    await fetchSubjects();

    return response;
  };

  // ============================================
  // ACTIVATE SUBJECT
  // ============================================

  const activate = async (id) => {
    const response = await activateSubject(id);

    await fetchSubjects();

    return response;
  };

  // ============================================
  // DEACTIVATE SUBJECT
  // ============================================

  const deactivate = async (id) => {
    const response = await deactivateSubject(id);

    await fetchSubjects();

    return response;
  };

  return {
    subjects,
    loading,
    error,
    addSubject,
    editSubject,
    activate,
    deactivate,
    refetch: fetchSubjects,
  };
}

export default useSubjects;