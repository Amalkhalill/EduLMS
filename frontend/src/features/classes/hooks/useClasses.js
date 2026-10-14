import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getClasses,
  createClass,
  updateClass,
  assignTeacher,
  removeTeacher,
  activateClass,
  deactivateClass,
} from "../../../api/classApi";

// =====================================================
// QUERY KEY
// =====================================================

export const CLASS_QUERY_KEY = ["classes"];

// =====================================================
// useClasses
// =====================================================

function useClasses() {
  const queryClient = useQueryClient();

  // ===================================================
  // GET ALL CLASSES
  // ===================================================

  const {
    data: classes = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: CLASS_QUERY_KEY,

    queryFn: async () => {
      const response = await getClasses();

      return response.data || [];
    },
  });

  // ===================================================
  // CREATE CLASS
  // ===================================================

  const createMutation = useMutation({
    mutationFn: createClass,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CLASS_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // UPDATE CLASS
  // ===================================================

  const updateMutation = useMutation({
    mutationFn: ({ id, classData }) =>
      updateClass(id, classData),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CLASS_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // ASSIGN TEACHER
  // ===================================================

  const assignMutation = useMutation({
    mutationFn: ({ classId, teacherId }) =>
      assignTeacher(classId, teacherId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CLASS_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // REMOVE TEACHER
  // ===================================================

  const removeMutation = useMutation({
    mutationFn: removeTeacher,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CLASS_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // ACTIVATE CLASS
  // ===================================================

  const activateMutation = useMutation({
    mutationFn: activateClass,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CLASS_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // DEACTIVATE CLASS
  // ===================================================

  const deactivateMutation = useMutation({
    mutationFn: deactivateClass,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CLASS_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // RETURN
  // ===================================================

  return {
    classes,

    loading: isLoading,

    error: error
      ? error.response?.data?.message ||
        "Failed to load classes."
      : null,

    addClass: createMutation.mutateAsync,

    editClass: (id, classData) =>
      updateMutation.mutateAsync({
        id,
        classData,
      }),

    assign: (classId, teacherId) =>
      assignMutation.mutateAsync({
        classId,
        teacherId,
      }),

    remove: removeMutation.mutateAsync,

    activate: activateMutation.mutateAsync,

    deactivate: deactivateMutation.mutateAsync,
  };
}

export default useClasses;



// import { useEffect, useState } from "react";

// import {
//   getClasses,
//   createClass,
//   updateClass,
//   assignTeacher,
//   removeTeacher,
//   activateClass,
//   deactivateClass,
// } from "../../../api/classApi";

// function useClasses() {
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const fetchClasses = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       const response = await getClasses();

//       setClasses(response.data || []);
//     } catch (error) {
//       console.error("Classes error:", error);

//       setError(
//         error.response?.data?.message ||
//           "Failed to load classes."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchClasses();
//   }, []);

//   const addClass = async (classData) => {
//     const response = await createClass(classData);

//     await fetchClasses();

//     return response;
//   };

//   const editClass = async (id, classData) => {
//     const response = await updateClass(
//       id,
//       classData
//     );

//     await fetchClasses();

//     return response;
//   };

//   const assign = async (classId, teacherId) => {
//     const response = await assignTeacher(
//       classId,
//       teacherId
//     );

//     await fetchClasses();

//     return response;
//   };

//   const remove = async (classId) => {
//     const response = await removeTeacher(classId);

//     await fetchClasses();

//     return response;
//   };

//   const activate = async (id) => {
//     const response = await activateClass(id);

//     await fetchClasses();

//     return response;
//   };

//   const deactivate = async (id) => {
//     const response = await deactivateClass(id);

//     await fetchClasses();

//     return response;
//   };

//   return {
//     classes,
//     loading,
//     error,
//     addClass,
//     editClass,
//     assign,
//     remove,
//     activate,
//     deactivate,
//     refetch: fetchClasses,
//   };
// }

// export default useClasses;