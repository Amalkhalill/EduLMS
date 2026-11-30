import { useQuery } from "@tanstack/react-query";
import { getClasses } from "../../../api/classApi";
import { CLASS_QUERY_KEY } from "./useClasses";

function useClassesList(params) {
  return useQuery({
    queryKey: [...CLASS_QUERY_KEY, "list", params],
    queryFn: () => getClasses(params),
    placeholderData: (previous) => previous,
  });
}

export default useClassesList;