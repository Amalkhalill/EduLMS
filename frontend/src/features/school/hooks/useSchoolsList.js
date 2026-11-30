
import { useQuery } from "@tanstack/react-query";
import { getSchools } from "../../../api/schoolApi";
import { SCHOOL_QUERY_KEY } from "./useSchools";

function useSchoolsList(params) {
  return useQuery({
    queryKey: [...SCHOOL_QUERY_KEY, "list", params],
    queryFn: () => getSchools(params),
    placeholderData: (previous) => previous,
  });
}

export default useSchoolsList;