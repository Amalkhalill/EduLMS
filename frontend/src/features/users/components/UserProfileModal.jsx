import styles from "../pages/Users.module.css";

function UserProfileModal({
  user,
  onClose,
}) {
  if (!user) return null;

  const getInitials = () => {
    const first =
      user.firstName?.charAt(0) || "";

    const last =
      user.lastName?.charAt(0) || "";

    return `${first}${last}`.toUpperCase();
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.profileModal}>

        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <div className={styles.profileAvatar}>
          {getInitials()}
        </div>

        <h2>
          {user.firstName} {user.lastName}
        </h2>

        <p className={styles.profileEmail}>
          {user.email}
        </p>

        <div className={styles.profileDetails}>

          <div>
            <strong>Role</strong>
            <span>
              {user.role === "super_admin"
                ? "Super Admin"
                : user.role}
            </span>
          </div>

          <div>
            <strong>School</strong>
            <span>
              {user.school?.name || "—"}
            </span>
          </div>

          <div>
            <strong>Phone</strong>
            <span>
              {user.phone || "—"}
            </span>
          </div>

          <div>
            <strong>Address</strong>
            <span>
              {user.address || "—"}
            </span>
          </div>

          <div>
            <strong>Status</strong>
            <span>
              {user.isActive
                ? "Active"
                : "Inactive"}
            </span>
          </div>

          <div>
            <strong>Created</strong>
            <span>
              {user.createdAt
                ? new Date(
                    user.createdAt
                  ).toLocaleDateString()
                : "—"}
            </span>
          </div>

        </div>

        <button
          type="button"
          className={styles.closeModalButton}
          onClick={onClose}
        >
          Close
        </button>

      </div>
    </div>
  );
}

export default UserProfileModal;