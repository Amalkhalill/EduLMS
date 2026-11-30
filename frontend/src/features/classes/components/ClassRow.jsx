import styles from "./ClassRow.module.css";

const MY_ROLE_LABELS = {
  class_teacher: "Class Teacher",
  subject_teacher: "Subject Teacher",
  both: "Class + Subject Teacher",
};

function ClassRow({
  classRecord,
  canManage,
  showActions,
  showSchool,
  onEdit,
  onAssignTeacher,
  onAssignSubject,
  onRemoveTeacher,
  onViewStudents,
  onActivate,
  onDeactivate,
}) {
  const teacher = classRecord.teacher;
  const isActive = classRecord.status === "active";

  return (
    <tr className={styles.row}>
      <td className={`${styles.cell} ${styles.name}`}>
        {classRecord.name}

        {classRecord.myRole && (
          <span className={styles.roleTag}>
            {MY_ROLE_LABELS[classRecord.myRole]}
          </span>
        )}
      </td>

      <td className={`${styles.cell} ${styles.code}`}>{classRecord.code}</td>

      {showSchool && (
        <td className={styles.cell}>{classRecord.school?.name || "-"}</td>
      )}

      <td
        className={`${styles.cell} ${
          teacher ? styles.teacher : styles.notAssigned
        }`}
      >
        {teacher
          ? `${teacher.firstName} ${teacher.lastName}`
          : "Not Assigned"}
      </td>

      <td className={styles.cell}>
        <span
          className={`${styles.status} ${
            isActive ? styles.active : styles.inactive
          }`}
        >
          {classRecord.status}
        </span>
      </td>

      {showActions && (
        <td className={styles.cell}>
          <div className={styles.actions}>
            <button
              className={`${styles.button} ${styles.editButton}`}
              type="button"
              onClick={() => onViewStudents(classRecord)}
            >
              Students
            </button>

            {canManage && (
              <>
                <button
                  className={`${styles.button} ${styles.editButton}`}
                  type="button"
                  onClick={() => onEdit(classRecord)}
                >
                  Edit
                </button>

                {isActive && (
                  <>
                    <button
                      className={`${styles.button} ${styles.assignButton}`}
                      type="button"
                      onClick={() => onAssignTeacher(classRecord)}
                    >
                      {teacher ? "Change Class Teacher" : "Class Teacher"}
                    </button>

                    <button
                      className={`${styles.button} ${styles.assignButton}`}
                      type="button"
                      onClick={() => onAssignSubject(classRecord)}
                    >
                      Assign Subject
                    </button>
                  </>
                )}

                {teacher && (
                  <button
                    className={`${styles.button} ${styles.removeButton}`}
                    type="button"
                    onClick={() => onRemoveTeacher(classRecord)}
                  >
                    Remove Class Teacher
                  </button>
                )}

                {isActive ? (
                  <button
                    className={`${styles.button} ${styles.deactivateButton}`}
                    type="button"
                    onClick={() => onDeactivate(classRecord)}
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
                    className={`${styles.button} ${styles.activateButton}`}
                    type="button"
                    onClick={() => onActivate(classRecord)}
                  >
                    Activate
                  </button>
                )}
              </>
            )}
          </div>
        </td>
      )}
    </tr>
  );
}

export default ClassRow;


// import styles from "./ClassRow.module.css";

// function ClassRow({
//   classRecord,
//   onEdit,
//   onAssignTeacher,
//   onRemoveTeacher,
//   onActivate,
//   onDeactivate,
// }) {
//   const teacherName = classRecord.teacher
//     ? `${classRecord.teacher.firstName} ${classRecord.teacher.lastName}`
//     : "Not Assigned";

//   const isActive = classRecord.status === "active";

//   return (
//     <tr className={styles.row}>
//       <td className={`${styles.cell} ${styles.name}`}>
//         {classRecord.name}
//       </td>

//       <td className={`${styles.cell} ${styles.code}`}>
//         {classRecord.code}
//       </td>

//       <td className={styles.cell}>
//         {classRecord.school?.name || "-"}
//       </td>

//       <td
//         className={`${styles.cell} ${
//           classRecord.teacher
//             ? styles.teacher
//             : styles.notAssigned
//         }`}
//       >
//         {teacherName}
//       </td>

//       <td className={styles.cell}>
//         <span
//           className={`${styles.status} ${
//             isActive
//               ? styles.active
//               : styles.inactive
//           }`}
//         >
//           {classRecord.status}
//         </span>
//       </td>

//       <td className={styles.cell}>
//         <div className={styles.actions}>
//           <button
//             className={`${styles.button} ${styles.editButton}`}
//             type="button"
//             onClick={() => onEdit(classRecord)}
//           >
//             Edit
//           </button>

//           <button
//             className={`${styles.button} ${styles.assignButton}`}
//             type="button"
//             onClick={() =>
//               onAssignTeacher(classRecord)
//             }
//           >
//             Assign Teacher
//           </button>

//           {classRecord.teacher && (
//             <button
//               className={`${styles.button} ${styles.removeButton}`}
//               type="button"
//               onClick={() =>
//                 onRemoveTeacher(classRecord.id)
//               }
//             >
//               Remove Teacher
//             </button>
//           )}

//           {isActive ? (
//             <button
//               className={`${styles.button} ${styles.deactivateButton}`}
//               type="button"
//               onClick={() =>
//                 onDeactivate(classRecord.id)
//               }
//             >
//               Deactivate
//             </button>
//           ) : (
//             <button
//               className={`${styles.button} ${styles.activateButton}`}
//               type="button"
//               onClick={() =>
//                 onActivate(classRecord.id)
//               }
//             >
//               Activate
//             </button>
//           )}
//         </div>
//       </td>
//     </tr>
//   );
// }

// export default ClassRow;
