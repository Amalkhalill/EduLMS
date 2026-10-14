import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getSchools,
  createSchool,
  updateSchool,
  activateSchool,
  deactivateSchool,
} from "../../../api/schoolApi";

// =====================================================
// QUERY KEY
// =====================================================

export const SCHOOL_QUERY_KEY = ["schools"];

// =====================================================
// useSchools
// =====================================================

function useSchools(options = {}) {
  const queryClient = useQueryClient();

  // ===================================================
  // OPTIONS
  // ===================================================

  const {
    enabled = true,
  } = options;

  // ===================================================
  // GET ALL SCHOOLS
  // ===================================================

  const {
    data: schools = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: SCHOOL_QUERY_KEY,

    queryFn: async () => {
      const response = await getSchools();

      return response.data || [];
    },

    enabled,
  });

  // ===================================================
  // CREATE SCHOOL
  // ===================================================

  const createMutation = useMutation({
    mutationFn: createSchool,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SCHOOL_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // UPDATE SCHOOL
  // ===================================================

  const updateMutation = useMutation({
    mutationFn: ({ id, schoolData }) =>
      updateSchool(id, schoolData),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SCHOOL_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // DEACTIVATE SCHOOL
  // ===================================================

  const deactivateMutation = useMutation({
    mutationFn: deactivateSchool,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SCHOOL_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // ACTIVATE SCHOOL
  // ===================================================

  const activateMutation = useMutation({
    mutationFn: activateSchool,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SCHOOL_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // RETURN
  // =====================================================

  return {
    // Query data
    schools,

    // Query state
    loading: isLoading,

    error: error
      ? error.response?.data?.message ||
        "Failed to load schools."
      : null,

    // Mutations
    addSchool: createMutation.mutateAsync,

    editSchool: (id, schoolData) =>
      updateMutation.mutateAsync({
        id,
        schoolData,
      }),

    activate: activateMutation.mutateAsync,

    deactivate: deactivateMutation.mutateAsync,
  };
}

export default useSchools;