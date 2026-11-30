import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getSubjects,
  createSubject,
  updateSubject,
  activateSubject,
  deactivateSubject,
} from "../../../api/subjectApi";

export const SUBJECT_QUERY_KEY = ["subjects"];

function useSubjects(params = null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: [...SUBJECT_QUERY_KEY, "list", params],
    queryFn: () => getSubjects(params),
    enabled: params !== null,
    placeholderData: (previous) => previous,
  });

  // Subject deactivate ClassSubjects ko bhi badalta hai
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: SUBJECT_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: ["class-subjects"] });
  };

  const createMutation = useMutation({ mutationFn: createSubject, onSuccess: refresh });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateSubject(id, data),
    onSuccess: refresh,
  });
  const activateMutation = useMutation({ mutationFn: activateSubject, onSuccess: refresh });
  const deactivateMutation = useMutation({ mutationFn: deactivateSubject, onSuccess: refresh });

  return {
    subjects: query.data?.data || [],
    pagination: query.data?.pagination,
    summary: query.data?.summary,
    loading: params !== null && query.isPending,
    fetching: query.isFetching,
    error: query.isError
      ? query.error.response?.data?.message || "Failed to load subjects."
      : null,
    refetch: query.refetch,
    addSubject: createMutation.mutateAsync,
    editSubject: (id, data) => updateMutation.mutateAsync({ id, data }),
    activate: activateMutation.mutateAsync,
    deactivate: deactivateMutation.mutateAsync,
  };
}

export default useSubjects;
// import { useEffect, useState } from "react";

// import {
//   getSubjects,
//   createSubject,
//   updateSubject,
//   activateSubject,
//   deactivateSubject,
// } from "../../../api/subjectApi";

// function useSubjects() {
//   const [subjects, setSubjects] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // ============================================
//   // GET SUBJECTS
//   // ============================================

//   const fetchSubjects = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       const response = await getSubjects();

//       setSubjects(response.data || []);
//     } catch (error) {
//       console.error("Subjects error:", error);

//       setError(
//         error.response?.data?.message ||
//           "Failed to load subjects."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchSubjects();
//   }, []);

//   // ============================================
//   // CREATE SUBJECT
//   // ============================================

//   const addSubject = async (subjectData) => {
//     const response = await createSubject(subjectData);

//     await fetchSubjects();

//     return response;
//   };

//   // ============================================
//   // UPDATE SUBJECT
//   // ============================================

//   const editSubject = async (id, subjectData) => {
//     const response = await updateSubject(
//       id,
//       subjectData
//     );

//     await fetchSubjects();

//     return response;
//   };

//   // ============================================
//   // ACTIVATE SUBJECT
//   // ============================================

//   const activate = async (id) => {
//     const response = await activateSubject(id);

//     await fetchSubjects();

//     return response;
//   };

//   // ============================================
//   // DEACTIVATE SUBJECT
//   // ============================================

//   const deactivate = async (id) => {
//     const response = await deactivateSubject(id);

//     await fetchSubjects();

//     return response;
//   };

//   return {
//     subjects,
//     loading,
//     error,
//     addSubject,
//     editSubject,
//     activate,
//     deactivate,
//     refetch: fetchSubjects,
//   };
// }

// export default useSubjects;