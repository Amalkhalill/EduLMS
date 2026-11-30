import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getClassSubjects,
  createClassSubject,
  changeClassSubjectTeacher,
  removeClassSubjectTeacher,
  activateClassSubject,
} from "../../../api/classSubjectApi";

export const CLASS_SUBJECT_QUERY_KEY = ["class-subjects"];

// params null ho to list fetch nahi hoti, sirf mutations milte hain
function useClassSubjects(params = null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: [...CLASS_SUBJECT_QUERY_KEY, "list", params],
    queryFn: () => getClassSubjects(params),
    enabled: params !== null,
    placeholderData: (previous) => previous,
  });

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: CLASS_SUBJECT_QUERY_KEY });

  const createMutation = useMutation({ mutationFn: createClassSubject, onSuccess: refresh });
  const changeMutation = useMutation({
    mutationFn: ({ id, teacherId }) => changeClassSubjectTeacher(id, teacherId),
    onSuccess: refresh,
  });
  const removeMutation = useMutation({ mutationFn: removeClassSubjectTeacher, onSuccess: refresh });
  const activateMutation = useMutation({ mutationFn: activateClassSubject, onSuccess: refresh });

  return {
    classSubjects: query.data?.data || [],
    pagination: query.data?.pagination,
    loading: params !== null && query.isPending,
    fetching: query.isFetching,
    error: query.isError
      ? query.error.response?.data?.message || "Failed to load class subjects."
      : null,
    refetch: query.refetch,
    addClassSubject: createMutation.mutateAsync,
    changeTeacher: (id, teacherId) => changeMutation.mutateAsync({ id, teacherId }),
    removeTeacher: removeMutation.mutateAsync,
    activate: activateMutation.mutateAsync,
  };
}

export default useClassSubjects;



// import { useEffect, useState } from "react";

// import {
//   getClassSubjects,
//   createClassSubject,
//   changeClassSubjectTeacher,
//   removeClassSubjectTeacher,
//   activateClassSubject,
// } from "../../../api/classSubjectApi";

// function useClassSubjects() {
//   const [classSubjects, setClassSubjects] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // ============================================
//   // GET CLASS SUBJECTS
//   // ============================================

//   const fetchClassSubjects = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       const response = await getClassSubjects();

//       setClassSubjects(response.data || []);
//     } catch (error) {
//       console.error("Class subjects error:", error);

//       setError(
//         error.response?.data?.message ||
//           "Failed to load class subjects."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchClassSubjects();
//   }, []);

//   // ============================================
//   // CREATE CLASS SUBJECT
//   // Class + Subject + Teacher
//   // ============================================

//   const addClassSubject = async (classSubjectData) => {
//     const response = await createClassSubject(
//       classSubjectData
//     );

//     await fetchClassSubjects();

//     return response;
//   };

//   // ============================================
//   // CHANGE TEACHER
//   // ============================================

//   const changeTeacher = async (id, teacherId) => {
//     const response = await changeClassSubjectTeacher(
//       id,
//       teacherId
//     );

//     await fetchClassSubjects();

//     return response;
//   };

//   // ============================================
//   // REMOVE TEACHER
//   // ============================================

//   const removeTeacher = async (id) => {
//     const response = await removeClassSubjectTeacher(id);

//     await fetchClassSubjects();

//     return response;
//   };

//   // ============================================
//   // ACTIVATE
//   // ============================================

//   const activate = async (id) => {
//     const response = await activateClassSubject(id);

//     await fetchClassSubjects();

//     return response;
//   };

//   return {
//     classSubjects,
//     loading,
//     error,
//     addClassSubject,
//     changeTeacher,
//     removeTeacher,
//     activate,
//     refetch: fetchClassSubjects,
//   };
// }

// export default useClassSubjects;