
import DemoRequestRow from "./DemoRequestRow";

import styles from "./DemoRequestTable.module.css";

function DemoRequestTable({
  demoRequests,
  onView,
  onStatusChange,
}) {
  // ============================================
  // EMPTY STATE
  // ============================================

  if (!demoRequests.length) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>
          <span>⌁</span>
        </div>

        <div className={styles.emptyContent}>
          <p className={styles.emptyTitle}>
            No demo requests found
          </p>

          <p className={styles.emptyText}>
            There are currently no demo requests
            to display.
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

            <col className={styles.instituteColumn} />

            <col className={styles.designationColumn} />

            <col className={styles.schoolsColumn} />

            <col className={styles.studentsColumn} />

            <col className={styles.locationColumn} />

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

              {/* INSTITUTE */}

              <th
                className={`${styles.headerCell} ${styles.instituteHeader}`}
                scope="col"
              >
                Institute
              </th>

              {/* DESIGNATION */}

              <th
                className={`${styles.headerCell} ${styles.designationHeader}`}
                scope="col"
              >
                Designation
              </th>

              {/* SCHOOLS */}

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Schools
              </th>

              {/* STUDENTS */}

              <th
                className={`${styles.headerCell} ${styles.centerHeader}`}
                scope="col"
              >
                Students
              </th>

              {/* LOCATION */}

              <th
                className={`${styles.headerCell} ${styles.locationHeader}`}
                scope="col"
              >
                Location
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

            {demoRequests.map((demoRequest) => (
              <DemoRequestRow
                key={demoRequest.id}
                demoRequest={demoRequest}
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

export default DemoRequestTable;

