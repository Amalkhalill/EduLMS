import styles from "./SubjectRow.module.css";

function SubjectRow({
  subject,
  onEdit,
  onActivate,
  onDeactivate,
  canManage,
  showSchool,
}) {
  const isActive =
    subject.status === "active";

  return (<tr className={styles.row}>
    {/* ========================================
SUBJECT NAME
======================================== */}


    <td
      className={`${styles.cell} ${styles.name}`}
    >
      {subject.name}
    </td>

    {/* ========================================
      SUBJECT CODE
  ======================================== */}

    <td
      className={`${styles.cell} ${styles.code}`}
    >
      {subject.code}
    </td>

    {/* ========================================
      SCHOOL
  ======================================== */}

    {showSchool && (
      <td className={styles.cell}>
        {subject.school?.name || "-"}
      </td>
    )}

    {/* ========================================
      DESCRIPTION
  ======================================== */}

    <td className={styles.cell}>
      {subject.description || "-"}
    </td>

    {/* ========================================
      STATUS
  ======================================== */}

    <td className={styles.cell}>
      <span
        className={`${styles.status} ${isActive
          ? styles.active
          : styles.inactive
          }`}
      >
        {subject.status}
      </span>
    </td>

    {/* ========================================
      ACTIONS
  ======================================== */}
    {canManage && (
      <td className={styles.cell}>
        <div className={styles.actions}>
          <button
            className={`${styles.button} ${styles.editButton}`}
            type="button"
            onClick={() => onEdit(subject)}
          >
            Edit
          </button>

          {isActive ? (
            <button
              className={`${styles.button} ${styles.deactivateButton}`}
              type="button"
              onClick={() =>
                onDeactivate(subject.id)
              }
            >
              Deactivate
            </button>
          ) : (
            <button
              className={`${styles.button} ${styles.activateButton}`}
              type="button"
              onClick={() =>
                onActivate(subject.id)
              }
            >
              Activate
            </button>
          )}
        </div>
      </td>
    )}
  </tr>


  );
}

export default SubjectRow;
