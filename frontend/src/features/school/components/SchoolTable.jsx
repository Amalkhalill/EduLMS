
import SchoolRow from "./SchoolRow";

import styles from "./SchoolTable.module.css";

function SchoolTable({
  schools,
  onEdit,
  onView,
  onActivate,
  onDeactivate,
}) {
  // ============================================
  // EMPTY STATE
  // ============================================

  if (!schools.length) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>
          <span>⌂</span>
        </div>

        <div className={styles.emptyContent}>
          <p className={styles.emptyTitle}>
            No schools found
          </p>

          <p className={styles.emptyText}>
            There are currently no schools to display.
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
            <col className={styles.codeColumn} />
            <col className={styles.emailColumn} />
            <col className={styles.phoneColumn} />
            <col className={styles.statusColumn} />
            <col className={styles.createdColumn} />
            <col className={styles.actionsColumn} />
          </colgroup>

          {/* ========================================
              TABLE HEADER
          ======================================== */}

          <thead className={styles.thead}>
            <tr>
              
              {/* NAME */}

              <th
                className={`${styles.headerCell} ${styles.nameHeader}`}
                scope="col"
              >
                Name
              </th>

              {/* CODE */}

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Code
              </th>

              {/* EMAIL */}

              <th
                className={`${styles.headerCell} ${styles.emailHeader}`}
                scope="col"
              >
                Email
              </th>

              {/* PHONE */}

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Phone
              </th>

              {/* STATUS */}

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Status
              </th>

              {/* CREATED */}

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Created
              </th>

              {/* ACTIONS */}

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
            {schools.map((school) => (
              <SchoolRow
                key={school.id}
                school={school}
                onEdit={onEdit}
                onView={onView}
                onActivate={onActivate}
                onDeactivate={onDeactivate}
              />
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
}

export default SchoolTable;
