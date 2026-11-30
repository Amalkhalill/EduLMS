import ClassSubjectRow from "./ClassSubjectRow";
import styles from "./ClassSubjectTable.module.css";

function ClassSubjectTable({ classSubjects, canManage, onChangeTeacher, onRemoveTeacher, onActivate, onEnrollClass }) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Class</th>
            <th>Subject</th>
            <th>Teacher</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {classSubjects.length > 0 ? (
            classSubjects.map((classSubject) => (
              <ClassSubjectRow
                key={classSubject.id}
                classSubject={classSubject}
                canManage={canManage}
                onChangeTeacher={onChangeTeacher}
                onRemoveTeacher={onRemoveTeacher}
                onActivate={onActivate}
                onEnrollClass={onEnrollClass}
              />
            ))
          ) : (
            <tr>
              <td colSpan="5" className={styles.emptyState}>
                No class subjects found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ClassSubjectTable;



// import ClassSubjectRow from "./ClassSubjectRow";
// import styles from "./ClassSubjectTable.module.css";

// function ClassSubjectTable({
//     classSubjects,
//     getTeachersForClassSubject,
//     onChangeTeacher,
//     onRemoveTeacher,
//     onActivate,
// }) {
//     return (
//         <div className={styles.tableWrapper}>
//             <table className={styles.table}>
//                 <thead>
//                     <tr>
//                         <th>Class</th>
//                         <th>Subject</th>
//                         <th>Teacher</th>
//                         <th>Status</th>
//                         <th>Actions</th>
//                     </tr>
//                 </thead>

//                 <tbody>
//                     {classSubjects.length > 0 ? (
//                         classSubjects.map((classSubject) => (
//                             <ClassSubjectRow
//                                 key={classSubject.id}
//                                 classSubject={classSubject}
//                                 teachers={getTeachersForClassSubject(
//                                     classSubject
//                                 )}
//                                 onChangeTeacher={onChangeTeacher}
//                                 onRemoveTeacher={onRemoveTeacher}
//                                 onActivate={onActivate}
//                             />
//                         ))
//                     ) : (
//                         <tr>
//                             <td
//                                 colSpan="5"
//                                 className={styles.emptyState}
//                             >
//                                 No class subjects found.
//                             </td>
//                         </tr>
//                     )}
//                 </tbody>
//             </table>
//         </div>
//     );
// }

// export default ClassSubjectTable;