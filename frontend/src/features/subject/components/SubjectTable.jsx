import SubjectRow from "./SubjectRow";
import styles from "./SubjectTable.module.css";

function SubjectTable({ subjects, canManage, showSchool, onEdit, onActivate, onDeactivate }) {
  if (!subjects.length) {
    return <div className={styles.emptyState}>No subjects found.</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead className={styles.header}>
            <tr>
              <th className={styles.headerCell}>Subject</th>
              <th className={styles.headerCell}>Code</th>
              {showSchool && <th className={styles.headerCell}>School</th>}
              <th className={styles.headerCell}>Description</th>
              <th className={styles.headerCell}>Status</th>
              {canManage && <th className={styles.headerCell}>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {subjects.map((subject) => (
              <SubjectRow
                key={subject.id}
                subject={subject}
                canManage={canManage}
                showSchool={showSchool}
                onEdit={onEdit}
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

export default SubjectTable;




// import SubjectRow from "./SubjectRow";

// import styles from "./SubjectTable.module.css";

// function SubjectTable({
//   subjects,
//   onEdit,
//   onActivate,
//   onDeactivate,
// }) {
//   // ============================================
//   // EMPTY STATE
//   // ============================================

//   if (!subjects.length) {
//     return (
//       <div className={styles.emptyState}>
//         No subjects found.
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
//                 Subject
//               </th>

//               <th className={styles.headerCell}>
//                 Code
//               </th>

//               <th className={styles.headerCell}>
//                 School
//               </th>

//               <th className={styles.headerCell}>
//                 Description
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
//             {subjects.map((subject) => (
//               <SubjectRow
//                 key={subject.id}
//                 subject={subject}
//                 onEdit={onEdit}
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

// export default SubjectTable;