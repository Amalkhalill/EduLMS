import { useQuery } from "@tanstack/react-query";

import { getSchoolById } from "../../../api/schoolApi";

import { SCHOOL_QUERY_KEY } from "./useSchools";

// =====================================================
// useSchool
// =====================================================

function useSchool(id) {
  const {
    data: school,
    isLoading,
    error,
  } = useQuery({
    queryKey: [...SCHOOL_QUERY_KEY, id],

    queryFn: async () => {
      const response = await getSchoolById(id);

      return response.data;
    },

    enabled: Boolean(id),
  });

  return {
    school,
    loading: isLoading,

    error: error
      ? error.response?.data?.message ||
        "Failed to load school."
      : null,
  };
}

export default useSchool;

