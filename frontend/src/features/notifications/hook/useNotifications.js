import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getMyNotifications,
  markNotificationAsRead,
  getUnreadNotificationsCount,
} from "../../../api/notificationApi";

import { getSocket } from "../../../services/socket";

function useNotifications(autoFetch = true) {
  const [notifications, setNotifications] =
    useState([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState(null);

  // =====================================================
  // GET MY NOTIFICATIONS
  // =====================================================

  const fetchNotifications =
    useCallback(async () => {
      try {
        setLoading(true);
        setError(null);

        const data =
          await getMyNotifications();

        const notificationList =
          Array.isArray(data.data)
            ? data.data
            : Array.isArray(
                data.data?.notifications
              )
            ? data.data.notifications
            : [];

        setNotifications(
          notificationList
        );

        return data;

      } catch (err) {
        const message =
          err.response?.data?.message ||
          "Failed to fetch notifications";

        setError(message);

        throw err;

      } finally {
        setLoading(false);
      }
    }, []);

  // =====================================================
  // GET UNREAD COUNT
  // =====================================================

  const fetchUnreadCount =
    useCallback(async () => {
      try {
        const data =
          await getUnreadNotificationsCount();

        const count =
          data.data?.unreadCount ?? 0;

        setUnreadCount(count);

        return count;

      } catch (err) {
        console.error(
          "Failed to fetch unread notification count",
          err
        );

        return 0;
      }
    }, []);

  // =====================================================
  // MARK NOTIFICATION AS READ
  // =====================================================

  const markAsRead =
    useCallback(async (id) => {
      try {
        const data =
          await markNotificationAsRead(id);

        setNotifications(
          (previousNotifications) =>
            previousNotifications.map(
              (notification) =>
                notification.id === id
                  ? {
                      ...notification,
                      isRead: true,
                    }
                  : notification
            )
        );

        setUnreadCount(
          (previousCount) =>
            previousCount > 0
              ? previousCount - 1
              : 0
        );

        return data;

      } catch (err) {
        const message =
          err.response?.data?.message ||
          "Failed to mark notification as read";

        setError(message);

        throw err;
      }
    }, []);

  // =====================================================
  // INITIAL FETCH
  // =====================================================

  useEffect(() => {
    if (!autoFetch) return;

    const loadNotifications =
      async () => {
        try {
          await Promise.all([
            fetchNotifications(),
            fetchUnreadCount(),
          ]);

        } catch (err) {
          // Error already handled
        }
      };

    loadNotifications();

  }, [
    autoFetch,
    fetchNotifications,
    fetchUnreadCount,
  ]);

  // =====================================================
  // REAL-TIME SOCKET NOTIFICATION
  // =====================================================

  useEffect(() => {
    if (!autoFetch) return;

    // AuthContext is responsible for
    // connecting the WebSocket.
    const socket = getSocket();

    if (!socket) {
      console.warn(
        "Socket not available for notification listener"
      );

      return;
    }

    // Listen for new notification
    const handleNewNotification =
      (notification) => {
        console.log(
          "New real-time notification:",
          notification
        );

        // Add new notification at the top
        setNotifications(
          (previousNotifications) => [
            notification,
            ...previousNotifications,
          ]
        );

        // Increase unread count
        setUnreadCount(
          (previousCount) =>
            previousCount + 1
        );
      };

    socket.on(
      "notification:new",
      handleNewNotification
    );

    // Cleanup listener
    return () => {
      socket.off(
        "notification:new",
        handleNewNotification
      );
    };

  }, [autoFetch]);

  // =====================================================
  // RETURN
  // =====================================================

  return {
    notifications,
    unreadCount,
    loading,
    error,

    fetchNotifications,
    fetchUnreadCount,
    markAsRead,

    refetch: fetchNotifications,
  };
}

export default useNotifications;




// import { useCallback, useEffect, useState } from "react";

// import {
//   getMyNotifications,
//   markNotificationAsRead,
//   getUnreadNotificationsCount,
// } from "../../../api/notificationApi";

// function useNotifications(autoFetch = true) {
//   const [notifications, setNotifications] = useState([]);
//   const [unreadCount, setUnreadCount] = useState(0);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   // ============================================
//   // GET MY NOTIFICATIONS
//   // ============================================
//   const fetchNotifications = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       const data = await getMyNotifications();

//       const notificationList = Array.isArray(data.data)
//         ? data.data
//         : Array.isArray(data.data?.notifications)
//           ? data.data.notifications
//           : [];

//       setNotifications(notificationList);

//       return data;
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         "Failed to fetch notifications";

//       setError(message);
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   // ============================================
//   // GET UNREAD COUNT
//   // ============================================
//   const fetchUnreadCount = useCallback(async () => {
//     try {
//       const data = await getUnreadNotificationsCount();

//       const count = data.data?.unreadCount ?? 0;

//       setUnreadCount(count);

//       return count;
//     } catch (err) {
//       console.error(
//         "Failed to fetch unread notification count",
//         err
//       );

//       return 0;
//     }
//   }, []);

//   // ============================================
//   // MARK NOTIFICATION AS READ
//   // ============================================
//   const markAsRead = useCallback(async (id) => {
//     try {
//       const data = await markNotificationAsRead(id);

//       setNotifications((previousNotifications) =>
//         previousNotifications.map((notification) =>
//           notification.id === id
//             ? { ...notification, isRead: true }
//             : notification
//         )
//       );

//       setUnreadCount((previousCount) =>
//         previousCount > 0 ? previousCount - 1 : 0
//       );

//       return data;
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         "Failed to mark notification as read";

//       setError(message);
//       throw err;
//     }
//   }, []);

//   // ============================================
//   // INITIAL FETCH
//   // ============================================
//   useEffect(() => {
//     if (!autoFetch) return;

//     const loadNotifications = async () => {
//       try {
//         await Promise.all([
//           fetchNotifications(),
//           fetchUnreadCount(),
//         ]);
//       } catch (err) {
//         // Error is already handled inside the functions.
//       }
//     };

//     loadNotifications();
//   }, [autoFetch, fetchNotifications, fetchUnreadCount]);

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