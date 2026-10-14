import StudentSubjectRow from "./StudentSubjectRow";
import styles from "./StudentSubjectTable.module.css";

function StudentSubjectTable({
    studentSubjects,
    onRemove,
}) {
    return (
        <div className={styles.tableWrapper}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Class</th>
                        <th>Subject</th>
                        <th>Teacher</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {studentSubjects.length > 0 ? (
                        studentSubjects.map((enrollment) => (
                            <StudentSubjectRow
                                key={enrollment.id}
                                enrollment={enrollment}
                                onRemove={onRemove}
                            />
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan="6"
                                className={styles.emptyState}
                            >
                                No student subject enrollments found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default StudentSubjectTable;