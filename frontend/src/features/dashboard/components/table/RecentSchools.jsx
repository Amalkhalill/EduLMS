
import SchoolRow from "./SchoolRow";

import styles from "./RecentSchools.module.css";


function RecentSchools({
  schools = [],
  loading = false,
  error = "",
}) {

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <section className={styles.recentSchools}>

        <div className={styles.header}>
          <div>

            <h2 className={styles.title}>
              Recent Schools
            </h2>

            <p className={styles.subtitle}>
              Recently added schools
            </p>

          </div>
        </div>

        <div className={styles.message}>
          Loading schools...
        </div>

      </section>
    );
  }


  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <section className={styles.recentSchools}>

        <div className={styles.header}>
          <div>

            <h2 className={styles.title}>
              Recent Schools
            </h2>

            <p className={styles.subtitle}>
              Recently added schools
            </p>

          </div>
        </div>

        <div className={styles.errorMessage}>
          {error}
        </div>

      </section>
    );
  }


  // =====================================================
  // EMPTY
  // =====================================================

  if (!schools.length) {
    return (
      <section className={styles.recentSchools}>

        <div className={styles.header}>
          <div>

            <h2 className={styles.title}>
              Recent Schools
            </h2>

            <p className={styles.subtitle}>
              Recently added schools
            </p>

          </div>
        </div>

        <div className={styles.message}>
          No schools found.
        </div>

      </section>
    );
  }


  // =====================================================
  // DATA
  // =====================================================

  return (
    <section className={styles.recentSchools}>

      {/* ========================================
          HEADER
      ======================================== */}

      <div className={styles.header}>

        <div>

          <h2 className={styles.title}>
            Recent Schools
          </h2>

          <p className={styles.subtitle}>
            Recently added schools
          </p>

        </div>

      </div>


      {/* ========================================
          TABLE
      ======================================== */}

      <div className={styles.tableWrapper}>

        <table className={styles.table}>

          <thead>

            <tr>

              <th>School</th>

              <th>Admin</th>

              <th>Students</th>

              <th>Plan</th>

              <th>Status</th>

              <th>Created</th>

              <th>Actions</th>

            </tr>

          </thead>


          <tbody>

            {schools.map((school) => (

              <SchoolRow
                key={school.id}
                school={school}
              />

            ))}

          </tbody>

        </table>

      </div>

    </section>
  );
}


export default RecentSchools;

