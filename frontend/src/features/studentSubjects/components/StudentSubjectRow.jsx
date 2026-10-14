import { useState } from "react";
import { toast } from "react-toastify";

import styles from "./StudentSubjectRow.module.css";

function StudentSubjectRow({
    enrollment,
    onRemove,
}) {
    const [loading, setLoading] = useState(false);

    const student = enrollment.student;
    const classSubject = enrollment.classSubject;
    const classData = classSubject?.class;
    const subject = classSubject?.subject;
    const teacher = classSubject?.teacher;

    const handleRemove = async () => {
        try {
            setLoading(true);

            const response = await onRemove(
                enrollment.studentId,
                enrollment.classSubjectId
            );

            toast.success(
                response.message ||
                    "Student removed from subject successfully."
            );
        } catch (error) {
            console.error(
                "Remove student subject error:",
                error
            );

            toast.error(
                error.response?.data?.message ||
                    "Failed to remove student from subject."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <tr>
            {/* STUDENT */}

            <td className={styles.studentCell}>
                <div className={styles.primaryText}>
                    {student?.firstName || "-"}{" "}
                    {student?.lastName || ""}
                </div>

                {student?.email && (
                    <div className={styles.secondaryText}>
                        {student.email}
                    </div>
                )}
            </td>

            {/* CLASS */}

            <td className={styles.classCell}>
                <div className={styles.primaryText}>
                    {classData?.name || "-"}
                </div>

                {classData?.code && (
                    <div className={styles.secondaryText}>
                        {classData.code}
                    </div>
                )}
            </td>

            {/* SUBJECT */}

            <td className={styles.subjectCell}>
                <div className={styles.primaryText}>
                    {subject?.name || "-"}
                </div>

                {subject?.code && (
                    <div className={styles.secondaryText}>
                        {subject.code}
                    </div>
                )}
            </td>

            {/* TEACHER */}

            <td className={styles.teacherCell}>
                {teacher ? (
                    <>
                        <div className={styles.primaryText}>
                            {teacher.firstName}{" "}
                            {teacher.lastName}
                        </div>

                        {teacher.email && (
                            <div className={styles.secondaryText}>
                                {teacher.email}
                            </div>
                        )}
                    </>
                ) : (
                    <span className={styles.noTeacher}>
                        No Teacher
                    </span>
                )}
            </td>

            {/* STATUS */}

            <td>
                <span
                    className={
                        enrollment.status === "active"
                            ? styles.activeBadge
                            : styles.inactiveBadge
                    }
                >
                    {enrollment.status}
                </span>
            </td>

            {/* ACTION */}

            <td>
                <button
                    type="button"
                    className={styles.removeButton}
                    onClick={handleRemove}
                    disabled={loading}
                >
                    {loading
                        ? "Removing..."
                        : "Remove"}
                </button>
            </td>
        </tr>
    );
}

export default StudentSubjectRow;