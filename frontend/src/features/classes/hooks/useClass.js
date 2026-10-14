
import { useQuery } from "@tanstack/react-query";

import { getClassById } from "../../../api/classApi";

import { CLASS_QUERY_KEY } from "./useClasses";

// =====================================================
// useClass
// =====================================================

function useClass(id) {
  const {
    data: classRecord,
    isLoading,
    error,
  } = useQuery({
    queryKey: [...CLASS_QUERY_KEY, id],

    queryFn: async () => {
      const response = await getClassById(id);

      return response.data;
    },

    enabled: Boolean(id),
  });

  return {
    classRecord,
    loading: isLoading,

    error: error
      ? error.response?.data?.message ||
        "Failed to load class."
      : null,
  };
}

export default useClass;

