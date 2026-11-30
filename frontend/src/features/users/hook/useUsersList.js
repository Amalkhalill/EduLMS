import { useQuery } from "@tanstack/react-query";
import { getUsers } from "../../../api/userApi";
import { USER_QUERY_KEY } from "./useUsers";

function useUsersList(params) {
  return useQuery({
    queryKey: [...USER_QUERY_KEY, "list", params],
    queryFn: () => getUsers(params),
    placeholderData: (previous) => previous,
  });
}

export default useUsersList;