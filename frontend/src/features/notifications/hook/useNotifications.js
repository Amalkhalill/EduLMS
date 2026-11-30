import { useEffect } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationsCount,
} from "../../../api/notificationApi";

import { getSocket } from "../../../services/socket";
import { useAuth } from "../../auth/context/AuthContext";

// =====================================================
// QUERY KEYS (userId ke saath, taake users ka data na mile)
// =====================================================

const notificationKeys = (userId) => ({
  list: ["notifications", userId, "list"],
  count: ["notifications", userId, "unread-count"],
});

// =====================================================
// API RESPONSE HELPERS
// =====================================================

const extractList = (response) => {
  if (Array.isArray(response?.data)) return response.data;

  if (Array.isArray(response?.data?.notifications)) {
    return response.data.notifications;
  }

  return [];
};

const fetchList = async () => extractList(await getMyNotifications());

const fetchCount = async () => {
  const response = await getUnreadNotificationsCount();

  return response?.data?.unreadCount ?? 0;
};

// =====================================================
// REAL-TIME SOCKET
// =====================================================

function useNotificationSocket(userId, enabled) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !userId) return undefined;

    // AuthContext socket connect karta hai.
    const socket = getSocket();

    if (!socket) return undefined;

    const keys = notificationKeys(userId);

    const handleNewNotification = (notification) => {
      // List mein sab se upar jodo (agar load ho chuki hai),
      // aur same id dobara na judne do.
      queryClient.setQueryData(keys.list, (previous) => {
        if (!Array.isArray(previous)) return previous;

        if (previous.some((item) => item.id === notification.id)) {
          return previous;
        }

        return [notification, ...previous];
      });

      // Count ko +1 karne ke bajaye server se lo (double count nahi hota).
      queryClient.invalidateQueries({ queryKey: keys.count });
    };

    // Reconnect ke baad jo notifications miss hui thin, wo mil jayein.
    const handleConnect = () => {
      queryClient.invalidateQueries({ queryKey: keys.count });
      queryClient.invalidateQueries({ queryKey: keys.list });
    };

    socket.on("notification:new", handleNewNotification);
    socket.on("connect", handleConnect);

    return () => {
      socket.off("notification:new", handleNewNotification);
      socket.off("connect", handleConnect);
    };
  }, [enabled, userId, queryClient]);
}

// =====================================================
// TOPBAR: SIRF UNREAD COUNT
// =====================================================

export function useUnreadNotificationCount() {
  const { user } = useAuth();
  const userId = user?.id;

  useNotificationSocket(userId, true);

  const { data } = useQuery({
    queryKey: notificationKeys(userId).count,
    queryFn: fetchCount,
    enabled: Boolean(userId),
    staleTime: 30 * 1000,
  });

  return { unreadCount: data ?? 0 };
}

// =====================================================
// NOTIFICATIONS PAGE: LIST + COUNT + MARK AS READ
// =====================================================

function useNotifications(autoFetch = true) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const userId = user?.id;
  const keys = notificationKeys(userId);
  const enabled = autoFetch && Boolean(userId);

  useNotificationSocket(userId, autoFetch);

  const listQuery = useQuery({
    queryKey: keys.list,
    queryFn: fetchList,
    enabled,
    staleTime: 30 * 1000,
  });

  const countQuery = useQuery({
    queryKey: keys.count,
    queryFn: fetchCount,
    enabled,
    staleTime: 30 * 1000,
  });

  const markMutation = useMutation({
    mutationFn: (id) => markNotificationAsRead(id),

    onSuccess: (_response, id) => {
      const currentList = queryClient.getQueryData(keys.list);

      // Count sirf tab kam karo jab ye notification waqai unread thi.
      const wasUnread = Array.isArray(currentList)
        ? currentList.some((item) => item.id === id && !item.isRead)
        : true;

      queryClient.setQueryData(keys.list, (previous) =>
        Array.isArray(previous)
          ? previous.map((item) =>
            item.id === id ? { ...item, isRead: true } : item
          )
          : previous
      );

      if (wasUnread) {
        queryClient.setQueryData(keys.count, (previous) =>
          Math.max(0, (previous ?? 0) - 1)
        );
      }
    },

    // Chahe kuch bhi ho, count server se mila lo (Topbar bhi sync).
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: keys.count });
    },
  });
  const markAllMutation = useMutation({
    mutationFn: () => markAllNotificationsAsRead(),

    onSuccess: () => {
      queryClient.setQueryData(keys.list, (previous) =>
        Array.isArray(previous)
          ? previous.map((item) => ({ ...item, isRead: true }))
          : previous
      );

      queryClient.setQueryData(keys.count, 0);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: keys.count });
    },
  });

  const errorMessage =
    listQuery.error?.response?.data?.message ||
    (listQuery.error ? "Failed to fetch notifications" : null) ||
    markMutation.error?.response?.data?.message ||
    (markMutation.error
      ? "Failed to mark notification as read"
      : null);

  return {
    notifications: listQuery.data ?? [],
    unreadCount: countQuery.data ?? 0,
    loading: listQuery.isLoading,
    error: errorMessage,

    fetchNotifications: listQuery.refetch,
    fetchUnreadCount: countQuery.refetch,
    markAsRead: (id) => markMutation.mutateAsync(id),
    markAllAsRead: () => markAllMutation.mutateAsync(),
    markingAll: markAllMutation.isPending,

    refetch: listQuery.refetch,
  };
}

export default useNotifications;
// import {
//   useCallback,
//   useEffect,
//   useState,
// } from "react";

// import {
//   getMyNotifications,
//   markNotificationAsRead,
//   getUnreadNotificationsCount,
// } from "../../../api/notificationApi";

// import { getSocket } from "../../../services/socket";

// function useNotifications(autoFetch = true) {
//   const [notifications, setNotifications] =
//     useState([]);

//   const [unreadCount, setUnreadCount] =
//     useState(0);

//   const [loading, setLoading] =
//     useState(false);

//   const [error, setError] =
//     useState(null);

//   // =====================================================
//   // GET MY NOTIFICATIONS
//   // =====================================================

//   const fetchNotifications =
//     useCallback(async () => {
//       try {
//         setLoading(true);
//         setError(null);

//         const data =
//           await getMyNotifications();

//         const notificationList =
//           Array.isArray(data.data)
//             ? data.data
//             : Array.isArray(
//                 data.data?.notifications
//               )
//             ? data.data.notifications
//             : [];

//         setNotifications(
//           notificationList
//         );

//         return data;

//       } catch (err) {
//         const message =
//           err.response?.data?.message ||
//           "Failed to fetch notifications";

//         setError(message);

//         throw err;

//       } finally {
//         setLoading(false);
//       }
//     }, []);

//   // =====================================================
//   // GET UNREAD COUNT
//   // =====================================================

//   const fetchUnreadCount =
//     useCallback(async () => {
//       try {
//         const data =
//           await getUnreadNotificationsCount();

//         const count =
//           data.data?.unreadCount ?? 0;

//         setUnreadCount(count);

//         return count;

//       } catch (err) {
//         console.error(
//           "Failed to fetch unread notification count",
//           err
//         );

//         return 0;
//       }
//     }, []);

//   // =====================================================
//   // MARK NOTIFICATION AS READ
//   // =====================================================

//   const markAsRead =
//     useCallback(async (id) => {
//       try {
//         const data =
//           await markNotificationAsRead(id);

//         setNotifications(
//           (previousNotifications) =>
//             previousNotifications.map(
//               (notification) =>
//                 notification.id === id
//                   ? {
//                       ...notification,
//                       isRead: true,
//                     }
//                   : notification
//             )
//         );

//         setUnreadCount(
//           (previousCount) =>
//             previousCount > 0
//               ? previousCount - 1
//               : 0
//         );

//         return data;

//       } catch (err) {
//         const message =
//           err.response?.data?.message ||
//           "Failed to mark notification as read";

//         setError(message);

//         throw err;
//       }
//     }, []);

//   // =====================================================
//   // INITIAL FETCH
//   // =====================================================

//   useEffect(() => {
//     if (!autoFetch) return;

//     const loadNotifications =
//       async () => {
//         try {
//           await Promise.all([
//             fetchNotifications(),
//             fetchUnreadCount(),
//           ]);

//         } catch (err) {
//           // Error already handled
//         }
//       };

//     loadNotifications();

//   }, [
//     autoFetch,
//     fetchNotifications,
//     fetchUnreadCount,
//   ]);

//   // =====================================================
//   // REAL-TIME SOCKET NOTIFICATION
//   // =====================================================

//   useEffect(() => {
//     if (!autoFetch) return;

//     // AuthContext is responsible for
//     // connecting the WebSocket.
//     const socket = getSocket();

//     if (!socket) {
//       console.warn(
//         "Socket not available for notification listener"
//       );

//       return;
//     }

//     // Listen for new notification
//     const handleNewNotification =
//       (notification) => {
//         console.log(
//           "New real-time notification:",
//           notification
//         );

//         // Add new notification at the top
//         setNotifications(
//           (previousNotifications) => [
//             notification,
//             ...previousNotifications,
//           ]
//         );

//         // Increase unread count
//         setUnreadCount(
//           (previousCount) =>
//             previousCount + 1
//         );
//       };

//     socket.on(
//       "notification:new",
//       handleNewNotification
//     );

//     // Cleanup listener
//     return () => {
//       socket.off(
//         "notification:new",
//         handleNewNotification
//       );
//     };

//   }, [autoFetch]);

//   // =====================================================
//   // RETURN
//   // =====================================================

//   return {
//     notifications,
//     unreadCount,
//     loading,
//     error,

//     fetchNotifications,
//     fetchUnreadCount,
//     markAsRead,

//     refetch: fetchNotifications,
//   };
// }

// export default useNotifications;



