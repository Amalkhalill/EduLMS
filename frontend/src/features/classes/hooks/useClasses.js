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

function useClasses({ enabled = true } = {}) {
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
    enabled,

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

      queryClient.invalidateQueries({
        queryKey: ["class-subjects"],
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

      queryClient.invalidateQueries({
        queryKey: ["class-subjects"],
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
