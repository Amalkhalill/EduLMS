import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getUsers,
  createUser,
  updateUser,
  activateUser,
  deactivateUser,
  deleteUser,
} from "../../../api/userApi";

// =====================================================
// QUERY KEY
// =====================================================

export const USER_QUERY_KEY = ["users"];

// =====================================================
// useUsers
// =====================================================

function useUsers() {
  const queryClient = useQueryClient();

  // ===================================================
  // GET ALL USERS
  // ===================================================

  const {
    data: users = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: USER_QUERY_KEY,

    queryFn: async () => {
      const response = await getUsers();

      return response.data || [];
    },
  });

  // ===================================================
  // CREATE USER
  // ===================================================

  const createMutation = useMutation({
    mutationFn: createUser,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // UPDATE USER
  // ===================================================

  const updateMutation = useMutation({
    mutationFn: ({ id, userData }) =>
      updateUser(id, userData),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // ACTIVATE USER
  // ===================================================

  const activateMutation = useMutation({
    mutationFn: activateUser,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // DEACTIVATE USER
  // ===================================================

  const deactivateMutation = useMutation({
    mutationFn: deactivateUser,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // DELETE USER
  // ===================================================

  const deleteMutation = useMutation({
    mutationFn: deleteUser,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_QUERY_KEY,
      });
    },
  });

  // ===================================================
  // RETURN
  // ===================================================

  return {
    users,

    loading: isLoading,

    error: error
      ? error.response?.data?.message ||
        "Failed to load users."
      : null,

    addUser: createMutation.mutateAsync,

    editUser: (id, userData) =>
      updateMutation.mutateAsync({
        id,
        userData,
      }),

    activate: activateMutation.mutateAsync,

    deactivate: deactivateMutation.mutateAsync,

    remove: deleteMutation.mutateAsync,
  };
}

export default useUsers;

