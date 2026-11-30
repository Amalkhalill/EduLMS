import { useEffect } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAnnouncements,
  getInboxAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  updateAnnouncementStatus,
} from "../../../api/announcement";

import { getSocket } from "../../../services/socket";
import { useAuth } from "../../auth/context/AuthContext";

const SENDER_ROLES = ["super_admin", "admin", "teacher"];

const errorText = (error, fallback) =>
  error
    ? error.response?.data?.message || fallback
    : null;

const useAnnouncements = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const userId = user?.id;
  const role = user?.role;

  const canSend = SENDER_ROLES.includes(role);
  // Super Admin sirf bhejta hai, usay inbox nahi milta.
  const canReceive = Boolean(role) && role !== "super_admin";

  const sentKey = ["announcements", userId, "sent"];
  const inboxKey = ["announcements", userId, "inbox"];

  // ---------------- SENT ----------------

  const sentQuery = useQuery({
    queryKey: sentKey,
    queryFn: async () => (await getAnnouncements()).data || [],
    enabled: Boolean(userId) && canSend,
    staleTime: 30 * 1000,
  });

  // ---------------- RECEIVED ----------------

  const inboxQuery = useQuery({
    queryKey: inboxKey,
    queryFn: async () =>
      (await getInboxAnnouncements()).data || [],
    enabled: Boolean(userId) && canReceive,
    staleTime: 30 * 1000,
  });

  // Nayi announcement ki notification aaye to inbox refresh ho.
  useEffect(() => {
    if (!userId || !canReceive) return undefined;

    const socket = getSocket();

    if (!socket) return undefined;

    const refreshInbox = () => {
      queryClient.invalidateQueries({
        queryKey: ["announcements", userId, "inbox"],
      });
    };

    socket.on("notification:new", refreshInbox);

    return () => {
      socket.off("notification:new", refreshInbox);
    };
  }, [userId, canReceive, queryClient]);

  // ---------------- MUTATIONS ----------------

  const refreshAll = () =>
    queryClient.invalidateQueries({
      queryKey: ["announcements", userId],
    });

  const createMutation = useMutation({
    mutationFn: createAnnouncement,
    onSuccess: refreshAll,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateAnnouncement(id, data),
    onSuccess: refreshAll,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAnnouncement,
    onSuccess: refreshAll,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status, publishAt }) =>
      updateAnnouncementStatus(id, status, publishAt),
    onSuccess: refreshAll,
  });

  const mutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending ||
    statusMutation.isPending;

  return {
    canSend,
    canReceive,

    sent: sentQuery.data ?? [],
    inbox: inboxQuery.data ?? [],

    sentLoading: sentQuery.isLoading,
    inboxLoading: inboxQuery.isLoading,

    sentError: errorText(
      sentQuery.error,
      "Failed to load announcements."
    ),
    inboxError: errorText(
      inboxQuery.error,
      "Failed to load announcements."
    ),

    refetchSent: sentQuery.refetch,
    refetchInbox: inboxQuery.refetch,

    create: (data) => createMutation.mutateAsync(data),

    update: (id, data) =>
      updateMutation.mutateAsync({ id, data }),

    remove: (id) => deleteMutation.mutateAsync(id),

    changeStatus: (id, status, publishAt) =>
      statusMutation.mutateAsync({ id, status, publishAt }),

    mutating,
  };
};

export default useAnnouncements;


// import {
//   useCallback,
//   useEffect,
//   useState,
// } from "react";

// import {
//   getAnnouncements,
//   createAnnouncement,
//   updateAnnouncement,
//   deleteAnnouncement,
//   updateAnnouncementStatus,
// } from "../../../api/announcement";

// const useAnnouncements = () => {
//   const [announcements, setAnnouncements] =
//     useState([]);

//   const [loading, setLoading] =
//     useState(true);

//   const [error, setError] =
//     useState("");

//   // =====================================================
//   // GET ANNOUNCEMENTS
//   // =====================================================

//   const fetchAnnouncements = useCallback(
//     async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response =
//           await getAnnouncements();

//         setAnnouncements(
//           response.data || []
//         );
//       } catch (error) {
//         setError(
//           error.response?.data?.message ||
//             "Failed to fetch announcements."
//         );
//       } finally {
//         setLoading(false);
//       }
//     },
//     []
//   );

//   // =====================================================
//   // CREATE ANNOUNCEMENT
//   // =====================================================

//   const addAnnouncement = useCallback(
//     async (data) => {
//       try {
//         setError("");

//         const response =
//           await createAnnouncement(data);

//         await fetchAnnouncements();

//         return response;
//       } catch (error) {
//         setError(
//           error.response?.data?.message ||
//             "Failed to create announcement."
//         );

//         throw error;
//       }
//     },
//     [fetchAnnouncements]
//   );

//   // =====================================================
//   // UPDATE ANNOUNCEMENT
//   // =====================================================

//   const editAnnouncement = useCallback(
//     async (id, data) => {
//       try {
//         setError("");

//         const response =
//           await updateAnnouncement(id, data);

//         await fetchAnnouncements();

//         return response;
//       } catch (error) {
//         setError(
//           error.response?.data?.message ||
//             "Failed to update announcement."
//         );

//         throw error;
//       }
//     },
//     [fetchAnnouncements]
//   );

//   // =====================================================
//   // DELETE ANNOUNCEMENT
//   // =====================================================

//   const removeAnnouncement = useCallback(
//     async (id) => {
//       try {
//         setError("");

//         const response =
//           await deleteAnnouncement(id);

//         await fetchAnnouncements();

//         return response;
//       } catch (error) {
//         setError(
//           error.response?.data?.message ||
//             "Failed to delete announcement."
//         );

//         throw error;
//       }
//     },
//     [fetchAnnouncements]
//   );

//   // =====================================================
//   // UPDATE STATUS
//   // =====================================================

//   const changeAnnouncementStatus =
//     useCallback(
//       async (id, status) => {
//         try {
//           setError("");

//           const response =
//             await updateAnnouncementStatus(
//               id,
//               status
//             );

//           await fetchAnnouncements();

//           return response;
//         } catch (error) {
//           setError(
//             error.response?.data?.message ||
//               "Failed to update announcement status."
//           );

//           throw error;
//         }
//       },
//       [fetchAnnouncements]
//     );

//   // =====================================================
//   // INITIAL FETCH
//   // =====================================================

//   useEffect(() => {
//     fetchAnnouncements();
//   }, [fetchAnnouncements]);

//   // =====================================================
//   // RETURN
//   // =====================================================

//   return {
//     announcements,

//     loading,

//     error,

//     fetchAnnouncements,

//     addAnnouncement,

//     editAnnouncement,

//     removeAnnouncement,

//     changeAnnouncementStatus,
//   };
// };

// export default useAnnouncements;