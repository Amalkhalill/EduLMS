import { useNavigate } from "react-router-dom";
import { MdNotificationsNone } from "react-icons/md";

import styles from "./NotificationList.module.css";
import { useAuth } from "../../auth/context/AuthContext";

function NotificationList({
  notifications,
  onMarkAsRead,
  loading = false,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();

  // ============================================
  // LOADING
  // ============================================

  if (loading) {
    return (
      <div className={styles.message}>
        Loading notifications...
      </div>
    );
  }

  // ============================================
  // EMPTY STATE
  // ============================================

  if (!notifications || notifications.length === 0) {
    return (
      <div className={styles.empty}>
        <MdNotificationsNone className={styles.emptyIcon} />

        <h3>No notifications</h3>

        <p>
          You don't have any notifications yet.
        </p>
      </div>
    );
  }

  // ============================================
  // WHERE EACH NOTIFICATION OPENS
  // ============================================

  const getTargetPath = (notification) => {
    switch (notification.entityType) {
      case "assessment":
        return `/dashboard/assessments/${notification.entityId}`;

      case "contact_message":
        return `/dashboard/contact-messages/${notification.entityId}`;

      case "demo_request":
        return `/dashboard/demo-requests/${notification.entityId}`;

      case "announcement":
        return "/dashboard/announcements";
         
      default:
        return null;
    }
  };

  // ============================================
  // HANDLE NOTIFICATION CLICK
  // ============================================

  const handleNotificationClick = async (notification) => {
    // Read mark karna fail ho to bhi page khulna chahiye.
    if (!notification.isRead) {
      try {
        await onMarkAsRead(notification.id);
      } catch (error) {
        console.error(
          "Failed to mark notification as read:",
          error
        );
      }
    }
    const targetPath = getTargetPath(notification);

    if (targetPath) {
      navigate(
        targetPath,
        notification.entityType === "announcement"
          ? { state: { tab: "received" } }   // seedha Received tab khule
          : undefined
      );
    }
  };

  // ============================================
  // FORMAT DATE
  // ============================================

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString();
  };

  return (
    <div className={styles.container}>
      {notifications.map((notification) => (
        <button
          type="button"
          key={notification.id}
          className={`${styles.notification} ${
            !notification.isRead ? styles.unread : ""
          }`}
          onClick={() =>
            handleNotificationClick(notification)
          }
        >
          {/* ICON */}

          <div className={styles.iconWrapper}>
            <MdNotificationsNone />
          </div>

          {/* CONTENT */}

          <div className={styles.content}>
            <div className={styles.titleRow}>
              <h3>{notification.title}</h3>

              {!notification.isRead && (
                <span className={styles.unreadDot}></span>
              )}
            </div>

            <p>{notification.message}</p>

            <span className={styles.date}>
              {formatDate(notification.createdAt)}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}

export default NotificationList;

// import { useNavigate } from "react-router-dom";
// import { MdNotificationsNone } from "react-icons/md";

// import styles from "./NotificationList.module.css";

// function NotificationList({
//   notifications,
//   onMarkAsRead,
//   loading = false,
// }) {
//   const navigate = useNavigate();

//   // ============================================
//   // LOADING
//   // ============================================

//   if (loading) {
//     return (
//       <div className={styles.message}>
//         Loading notifications...
//       </div>
//     );
//   }

//   // ============================================
//   // EMPTY STATE
//   // ============================================

//   if (!notifications || notifications.length === 0) {
//     return (
//       <div className={styles.empty}>
//         <MdNotificationsNone className={styles.emptyIcon} />

//         <h3>No notifications</h3>

//         <p>
//           You don't have any notifications yet.
//         </p>
//       </div>
//     );
//   }

//   // ============================================
//   // HANDLE NOTIFICATION CLICK
//   // ============================================

//   const handleNotificationClick = async (notification) => {
//     try {
//       // Only mark unread notification as read
//       if (!notification.isRead) {
//         await onMarkAsRead(notification.id);
//       }

//       // If notification belongs to an assignment,
//       // open assignment details
//       if (notification.entityType === "assignment") {
//         navigate(
//           `/dashboard/assignments/${notification.entityId}`
//         );
//       }
//       if (notification.entityType === "assessment") {
//         navigate(`/dashboard/assessments/${notification.entityId}`);
//       }
//       if (notification.entityType === "contact_message") {
//         navigate(`/dashboard/contact-messages/${notification.entityId}`);
//       }

//       if (notification.entityType === "demo_request") {
//         navigate(`/dashboard/demo-requests/${notification.entityId}`);
//       }
//     } catch (error) {
//       console.error(
//         "Failed to open notification:",
//         error
//       );
//     }
//   };

//   // ============================================
//   // FORMAT DATE
//   // ============================================

//   const formatDate = (date) => {
//     if (!date) return "";

//     return new Date(date).toLocaleString();
//   };

//   return (
//     <div className={styles.container}>
//       {notifications.map((notification) => (
//         <button
//           type="button"
//           key={notification.id}
//           className={`${styles.notification} ${!notification.isRead
//             ? styles.unread
//             : ""
//             }`}
//           onClick={() =>
//             handleNotificationClick(notification)
//           }
//         >
//           {/* ICON */}

//           <div className={styles.iconWrapper}>
//             <MdNotificationsNone />
//           </div>

//           {/* CONTENT */}

//           <div className={styles.content}>
//             <div className={styles.titleRow}>
//               <h3>{notification.title}</h3>

//               {!notification.isRead && (
//                 <span className={styles.unreadDot}></span>
//               )}
//             </div>

//             <p>{notification.message}</p>

//             <span className={styles.date}>
//               {formatDate(notification.createdAt)}
//             </span>
//           </div>
//         </button>
//       ))}
//     </div>
//   );
// }

// export default NotificationList;