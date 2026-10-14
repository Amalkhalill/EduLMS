
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  closeAssignment,
} from "../../../api/assignmentApi";

export const ASSIGNMENT_QUERY_KEY = ["assignments"];

function useAssignments(autoFetch = true) {
  const queryClient = useQueryClient();

  // ============================================
  // GET ALL ASSIGNMENTS
  // ============================================

  const {
    data: assignments = [],
    isLoading: assignmentsLoading,
    error: assignmentsError,
    refetch: refetchAssignments,
  } = useQuery({
    queryKey: ASSIGNMENT_QUERY_KEY,

    queryFn: async () => {
      const data = await getAssignments();

      // Backend response:
      // { success: true, data: [...] }

      return data.data || [];
    },

    enabled: autoFetch,
  });

  // ============================================
  // GET SINGLE ASSIGNMENT
  // ============================================

  const fetchAssignmentById = async (id) => {
    try {
      const data = await queryClient.fetchQuery({
        queryKey: [...ASSIGNMENT_QUERY_KEY, "detail", id],

        queryFn: () => getAssignmentById(id),
      });

      return data;
    } catch (err) {
      throw err;
    }
  };

  // ============================================
  // CREATE ASSIGNMENT
  // ============================================

  const createMutation = useMutation({
    mutationFn: createAssignment,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ASSIGNMENT_QUERY_KEY,
      });
    },
  });

  // ============================================
  // UPDATE ASSIGNMENT
  // ============================================

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) =>
      updateAssignment(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ASSIGNMENT_QUERY_KEY,
      });
    },
  });

  // ============================================
  // CLOSE ASSIGNMENT
  // ============================================

  const closeMutation = useMutation({
    mutationFn: closeAssignment,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ASSIGNMENT_QUERY_KEY,
      });
    },
  });

  // ============================================
  // LOADING
  // ============================================

  const loading =
    assignmentsLoading ||
    createMutation.isPending ||
    updateMutation.isPending ||
    closeMutation.isPending;

  // ============================================
  // ERROR
  // ============================================

  const errorObject =
    assignmentsError ||
    createMutation.error ||
    updateMutation.error ||
    closeMutation.error;

  const error = errorObject
    ? errorObject.response?.data?.message ||
      "Failed to load assignments."
    : null;

  // ============================================
  // RETURN
  // ============================================

  return {
    assignments,
    loading,
    error,

    // GET
    fetchAssignments: refetchAssignments,
    fetchAssignmentById,

    // CREATE
    addAssignment: createMutation.mutateAsync,

    // UPDATE
    editAssignment: (id, data) =>
      updateMutation.mutateAsync({
        id,
        data,
      }),

    // CLOSE
    closeAssignmentById:
      closeMutation.mutateAsync,

    // REFETCH
    refetch: refetchAssignments,
  };
}

export default useAssignments;

