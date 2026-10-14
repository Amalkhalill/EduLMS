import styles from "../pages/Users.module.css";

function DeleteUserModal({
  user,
  loading,
  onClose,
  onConfirm,
}) {
  if (!user) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.profileModal}>

        <h2>Delete User?</h2>

        <p>
          Are you sure you want to permanently
          delete{" "}
          <strong>
            {user.firstName} {user.lastName}
          </strong>
          ?
        </p>

        <p>
          This action cannot be undone.
        </p>

        <div className={styles.modalActions}>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading
              ? "Deleting..."
              : "Delete User"}
          </button>

        </div>

      </div>
    </div>
  );
}

export default DeleteUserModal;