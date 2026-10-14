import ContactMessageRow from "./ContactMessageRow";

import styles from "./ContactMessageTable.module.css";

function ContactMessageTable({
  contactMessages,
  onView,
  onStatusChange,
}) {
  // ============================================
  // EMPTY STATE
  // ============================================

  if (!contactMessages.length) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>
          <span>⌁</span>
        </div>

        <div className={styles.emptyContent}>
          <p className={styles.emptyTitle}>
            No Contact Messages Found
          </p>

          <p className={styles.emptyText}>
            There are currently no contact messages to display.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableContainer}>
        <table className={styles.table}>

          {/* ========================================
              COLUMN WIDTHS
          ======================================== */}

          <colgroup>
            <col className={styles.nameColumn} />
            <col className={styles.emailColumn} />
            <col className={styles.subjectColumn} />
            <col className={styles.statusColumn} />
            <col className={styles.createdColumn} />
            <col className={styles.actionsColumn} />
          </colgroup>

          {/* ========================================
              TABLE HEADER
          ======================================== */}

          <thead className={styles.thead}>
            <tr>

              <th
                className={`${styles.headerCell} ${styles.nameHeader}`}
                scope="col"
              >
                Name
              </th>

              <th
                className={`${styles.headerCell} ${styles.emailHeader}`}
                scope="col"
              >
                Email
              </th>

              <th
                className={`${styles.headerCell} ${styles.subjectHeader}`}
                scope="col"
              >
                Subject
              </th>

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Status
              </th>

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Created
              </th>

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Actions
              </th>

            </tr>
          </thead>

          {/* ========================================
              TABLE BODY
          ======================================== */}

          <tbody className={styles.tbody}>
            {contactMessages.map((contactMessage) => (
              <ContactMessageRow
                key={contactMessage.id}
                contactMessage={contactMessage}
                onView={onView}
                onStatusChange={onStatusChange}
              />
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
}

export default ContactMessageTable;