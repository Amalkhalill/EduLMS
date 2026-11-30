import ClassRow from "./ClassRow";
import styles from "./ClassTable.module.css";

function ClassTable({ classes, canManage, showActions, showSchool, ...handlers }) {
  if (!classes.length) {
    return <div className={styles.emptyState}>No classes found.</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead className={styles.header}>
            <tr>
              <th className={styles.headerCell}>Class</th>
              <th className={styles.headerCell}>Code</th>
              {showSchool && <th className={styles.headerCell}>School</th>}
              <th className={styles.headerCell}>Class Teacher</th>
              <th className={styles.headerCell}>Status</th>
              {showActions && <th className={styles.headerCell}>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {classes.map((classRecord) => (
              <ClassRow
                key={classRecord.id}
                classRecord={classRecord}
                canManage={canManage}
                showActions={showActions}
                showSchool={showSchool}
                {...handlers}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ClassTable;


// import ClassRow from "./ClassRow";
// import styles from "./ClassTable.module.css";

// function ClassTable({
//   classes,
//   onEdit,
//   onAssignTeacher,
//   onRemoveTeacher,
//   onActivate,
//   onDeactivate,
// }) {
//   if (!classes.length) {
//     return (
//       <div className={styles.emptyState}>
//         No classes found.
//       </div>
//     );
//   }

//   return (
//     <div className={styles.container}>
//       <div className={styles.tableWrapper}>
//         <table className={styles.table}>
//           <thead className={styles.header}>
//             <tr>
//               <th className={styles.headerCell}>
//                 Class
//               </th>

//               <th className={styles.headerCell}>
//                 Code
//               </th>

//               <th className={styles.headerCell}>
//                 School
//               </th>

//               <th className={styles.headerCell}>
//                 Teacher
//               </th>

//               <th className={styles.headerCell}>
//                 Status
//               </th>

//               <th className={styles.headerCell}>
//                 Actions
//               </th>
//             </tr>
//           </thead>

//           <tbody>
//             {classes.map((classRecord) => (
//               <ClassRow
//                 key={classRecord.id}
//                 classRecord={classRecord}
//                 onEdit={onEdit}
//                 onAssignTeacher={onAssignTeacher}
//                 onRemoveTeacher={onRemoveTeacher}
//                 onActivate={onActivate}
//                 onDeactivate={onDeactivate}
//               />
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

// export default ClassTable;
