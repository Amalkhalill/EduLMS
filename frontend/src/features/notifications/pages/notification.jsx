import { useNavigate } from "react-router-dom";

import useNotifications from "../hook/useNotifications";
import NotificationList from "../components/NotificationList";

import styles from "./Notifications.module.css";

function Notifications() {
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
  } = useNotifications();

  return (
    <div className={styles.page}>

      {/* ============================================
          HEADER
      ============================================ */}

      <div className={styles.header}>

        <div>
          <h1>Notifications</h1>

          <p>
            Stay updated with your latest notifications.
          </p>
        </div>

        {unreadCount > 0 && (
          <div className={styles.unreadCount}>
            {unreadCount} unread
          </div>
        )}

      </div>

      {/* ============================================
          BACK BUTTON
      ============================================ */}

      <button
        type="button"
        className={styles.backButton}
        onClick={() => navigate("/dashboard")}
      >
        ← Back to Dashboard
      </button>

      {/* ============================================
          ERROR
      ============================================ */}

      {error && (
        <div className={styles.error}>
          {error}
        </div>
      )}

      {/* ============================================
          NOTIFICATION LIST
      ============================================ */}

      <NotificationList
        notifications={notifications}
        onMarkAsRead={markAsRead}
        loading={loading}
      />

    </div>
  );
}

export default Notifications;