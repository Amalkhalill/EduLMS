
import { useQuery } from "@tanstack/react-query";

import { getAssignmentById } from "../../../api/assignmentApi";

export const ASSIGNMENT_DETAIL_QUERY_KEY = ["assignments", "detail"];

function useAssignment(id) {
  const {
    data: assignment,
    isLoading,
    error,
  } = useQuery({
    queryKey: [...ASSIGNMENT_DETAIL_QUERY_KEY, id],
    queryFn: async () => {
      const response = await getAssignmentById(id);

      // Backend response: { success: true, data: {...} }
      return response.data;
    },
    enabled: Boolean(id),
  });

  return {
    assignment,
    loading: isLoading,
    error: error
      ? error.response?.data?.message ||
        "Failed to load assignment."
      : null,
  };
}

export default useAssignment;

