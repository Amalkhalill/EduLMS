import { useState } from "react";
import { toast } from "react-toastify";

import styles from "./ClassSubjectRow.module.css";

function ClassSubjectRow({
    classSubject,
    teachers,
    onChangeTeacher,
    onRemoveTeacher,
    onActivate,
}) {
    const [showTeachers, setShowTeachers] = useState(false);
    const [loading, setLoading] = useState(false);

    const classData = classSubject.class;
    const subject = classSubject.subject;
    const teacher = classSubject.teacher;

    // =====================================================
    // CHANGE TEACHER
    // =====================================================

    const handleChangeTeacher = async (event) => {
        const teacherId = event.target.value;

        if (!teacherId || teacherId === teacher?.id) {
            return;
        }

        try {
            setLoading(true);

            const response = await onChangeTeacher(
                classSubject.id,
                teacherId
            );

            toast.success(
                response.message ||
                    "Teacher changed successfully."
            );

            setShowTeachers(false);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                    "Failed to change teacher."
            );
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // REMOVE TEACHER
    // =====================================================

    const handleRemoveTeacher = async () => {
        try {
            setLoading(true);

            const response = await onRemoveTeacher(
                classSubject.id
            );

            toast.success(
                response.message ||
                    "Teacher removed successfully."
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                    "Failed to remove teacher."
            );
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // ACTIVATE
    // =====================================================

    const handleActivate = async () => {
        try {
            setLoading(true);

            const response = await onActivate(
                classSubject.id
            );

            toast.success(
                response.message ||
                    "Class subject activated successfully."
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                    "Failed to activate class subject."
            );
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // UI
    // =====================================================

    return (
        <tr>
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
                            <div
                                className={
                                    styles.secondaryText
                                }
                            >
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
                        classSubject.status === "active"
                            ? styles.activeBadge
                            : styles.inactiveBadge
                    }
                >
                    {classSubject.status}
                </span>
            </td>

            {/* ACTIONS */}

            <td>
                <div className={styles.actions}>
                    {classSubject.status === "active" ? (
                        <>
                            {showTeachers ? (
                                <select
                                    className={
                                        styles.teacherSelect
                                    }
                                    defaultValue={
                                        teacher?.id || ""
                                    }
                                    onChange={
                                        handleChangeTeacher
                                    }
                                    disabled={loading}
                                >
                                    <option value="">
                                        Select Teacher
                                    </option>

                                    {teachers.map(
                                        (teacherOption) => (
                                            <option
                                                key={
                                                    teacherOption.id
                                                }
                                                value={
                                                    teacherOption.id
                                                }
                                            >
                                                {
                                                    teacherOption.firstName
                                                }{" "}
                                                {
                                                    teacherOption.lastName
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            ) : (
                                <button
                                    type="button"
                                    className={
                                        styles.changeButton
                                    }
                                    onClick={() =>
                                        setShowTeachers(true)
                                    }
                                    disabled={loading}
                                >
                                    Change Teacher
                                </button>
                            )}

                            <button
                                type="button"
                                className={
                                    styles.removeButton
                                }
                                onClick={
                                    handleRemoveTeacher
                                }
                                disabled={loading}
                            >
                                {loading
                                    ? "Processing..."
                                    : "Remove"}
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            className={
                                styles.activateButton
                            }
                            onClick={handleActivate}
                            disabled={loading}
                        >
                            {loading
                                ? "Activating..."
                                : "Activate"}
                        </button>
                    )}
                </div>
            </td>
        </tr>
    );
}

export default ClassSubjectRow;