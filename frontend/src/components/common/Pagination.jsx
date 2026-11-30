import styles from "./Pagination.module.css";

function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.total === 0) return null;

  const { page, limit, total, totalPages } = pagination;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className={styles.bar}>
      <span className={styles.info}>
        Showing {from}-{to} of {total}
      </span>

      {totalPages > 1 && (
        <div className={styles.buttons}>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
          >
            Previous
          </button>

          <span className={styles.page}>
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onChange(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Pagination;