import styles from "./ClassRow.module.css";

function ClassRow({
  classRecord,
  onEdit,
  onAssignTeacher,
  onRemoveTeacher,
  onActivate,
  onDeactivate,
}) {
  const teacherName = classRecord.teacher
    ? `${classRecord.teacher.firstName} ${classRecord.teacher.lastName}`
    : "Not Assigned";

  const isActive = classRecord.status === "active";

  return (
    <tr className={styles.row}>
      <td className={`${styles.cell} ${styles.name}`}>
        {classRecord.name}
      </td>

      <td className={`${styles.cell} ${styles.code}`}>
        {classRecord.code}
      </td>

      <td className={styles.cell}>
        {classRecord.school?.name || "-"}
      </td>

      <td
        className={`${styles.cell} ${
          classRecord.teacher
            ? styles.teacher
            : styles.notAssigned
        }`}
      >
        {teacherName}
      </td>

      <td className={styles.cell}>
        <span
          className={`${styles.status} ${
            isActive
              ? styles.active
              : styles.inactive
          }`}
        >
          {classRecord.status}
        </span>
      </td>

      <td className={styles.cell}>
        <div className={styles.actions}>
          <button
            className={`${styles.button} ${styles.editButton}`}
            type="button"
            onClick={() => onEdit(classRecord)}
          >
            Edit
          </button>

          <button
            className={`${styles.button} ${styles.assignButton}`}
            type="button"
            onClick={() =>
              onAssignTeacher(classRecord)
            }
          >
            Assign Teacher
          </button>

          {classRecord.teacher && (
            <button
              className={`${styles.button} ${styles.removeButton}`}
              type="button"
              onClick={() =>
                onRemoveTeacher(classRecord.id)
              }
            >
              Remove Teacher
            </button>
          )}

          {isActive ? (
            <button
              className={`${styles.button} ${styles.deactivateButton}`}
              type="button"
              onClick={() =>
                onDeactivate(classRecord.id)
              }
            >
              Deactivate
            </button>
          ) : (
            <button
              className={`${styles.button} ${styles.activateButton}`}
              type="button"
              onClick={() =>
                onActivate(classRecord.id)
              }
            >
              Activate
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

export default ClassRow;
