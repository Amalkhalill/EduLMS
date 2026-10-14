
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getDemoRequests,
  getDemoRequestById,
  updateDemoRequestStatus,
} from "../../../api/DemoRequestApi";

// =====================================================
// QUERY KEYS
// =====================================================

export const DEMO_REQUEST_QUERY_KEY = [
  "demoRequests",
];

export const DEMO_REQUEST_DETAIL_QUERY_KEY = (
  id
) => [
  "demoRequest",
  id,
];

// =====================================================
// useDemoRequests
// =====================================================

function useDemoRequests(id = null) {
  const queryClient = useQueryClient();

  // ===================================================
  // GET ALL DEMO REQUESTS
  // ===================================================

  const {
    data: demoRequests = [],
    isLoading: isLoadingList,
    error: listError,
  } = useQuery({
    queryKey: DEMO_REQUEST_QUERY_KEY,

    queryFn: async () => {
      const response = await getDemoRequests();

      return response.data || [];
    },

    enabled: !id,
  });

  // ===================================================
  // GET DEMO REQUEST BY ID
  // ===================================================

  const {
    data: demoRequest,
    isLoading: isLoadingDetail,
    error: detailError,
  } = useQuery({
    queryKey:
      DEMO_REQUEST_DETAIL_QUERY_KEY(id),

    queryFn: async () => {
      const response =
        await getDemoRequestById(id);

      return response.data;
    },

    enabled: Boolean(id),
  });

  // ===================================================
  // UPDATE STATUS
  // ===================================================

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) =>
      updateDemoRequestStatus(
        id,
        status
      ),

    onSuccess: (_, variables) => {
      // Refresh list
      queryClient.invalidateQueries({
        queryKey: DEMO_REQUEST_QUERY_KEY,
      });

      // Refresh detail
      queryClient.invalidateQueries({
        queryKey:
          DEMO_REQUEST_DETAIL_QUERY_KEY(
            variables.id
          ),
      });
    },
  });

  // ===================================================
  // RETURN
  // ===================================================

  return {
    // =================================================
    // LIST DATA
    // =================================================

    demoRequests,

    // =================================================
    // DETAIL DATA
    // =================================================

    demoRequest,

    // =================================================
    // LOADING
    // =================================================

    loading:
      isLoadingList ||
      isLoadingDetail,

    listLoading: isLoadingList,

    detailLoading: isLoadingDetail,

    // =================================================
    // ERROR
    // =================================================

    error: listError
      ? listError.response?.data?.message ||
        "Failed to load demo requests."
      : detailError
      ? detailError.response?.data?.message ||
        "Failed to load demo request."
      : null,

    // =================================================
    // UPDATE STATUS
    // =================================================

    updateStatus: (id, status) =>
      statusMutation.mutateAsync({
        id,
        status,
      }),
  };
}

export default useDemoRequests;

