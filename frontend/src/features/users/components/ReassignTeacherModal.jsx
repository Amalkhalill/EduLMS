import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";

import {
    getUsers,
    getTeachingAssignments,
    reassignTeacherAssignments,
    deactivateUser,
} from "../../../api/userApi";

import useClasses from "../../classes/hooks/useClasses";

import styles from "../pages/Users.module.css";

function ReassignTeacherModal({ teacher, onClose, onDone }) {
    const [replacementId, setReplacementId] = useState("");
    const [busy, setBusy] = useState(false);

    const assignmentsQuery = useQuery({
        queryKey: ["users", "assignments", teacher.id],
        queryFn: () => getTeachingAssignments(teacher.id),
    });

    const teachersQuery = useQuery({
        queryKey: ["users", "teacher-options", teacher.schoolId],
        queryFn: () =>
            getUsers({
                page: 1,
                limit: 100,
                role: "teacher",
                status: "active",
                schoolId: teacher.schoolId,
            }),
    });

    const assignments = assignmentsQuery.data?.data;

    const { classes = [] } = useClasses();

    const needsClassTeacher = (assignments?.classes?.length || 0) > 0;

    const busyByTeacher = new Map(
        classes
            .filter((item) => item.status === "active" && item.teacherId)
            .map((item) => [String(item.teacherId), item])
    );

    const options = (teachersQuery.data?.data || []).filter(
        (item) => item.id !== teacher.id && item.isVerified
    );

    const handleConfirm = async () => {
        if (assignments?.total > 0 && !replacementId) {
            toast.error("Please select the replacement teacher.");
            return;
        }

        try {
            setBusy(true);

            if (assignments?.total > 0) {
                await reassignTeacherAssignments(teacher.id, {
                    teacherId: replacementId,
                });
            }

            await deactivateUser(teacher.id);

            toast.success("Assignments reassigned and teacher deactivated.");
            onDone();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Could not complete the action."
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.profileModal}>
                <button
                    type="button"
                    className={styles.closeButton}
                    onClick={onClose}
                    disabled={busy}
                >
                    ×
                </button>

                <h2>Reassign before deactivating</h2>

                <p className={styles.hintText}>
                    {teacher.firstName} {teacher.lastName} still has active assignments.
                    A teacher cannot be deactivated until these are given to another
                    active teacher.
                </p>

                {assignmentsQuery.isPending ? (
                    <p className={styles.hintText}>Loading assignments...</p>
                ) : assignmentsQuery.isError ? (
                    <p className={styles.hintText}>
                        Could not load assignments. Please close and try again.
                    </p>
                ) : (
                    <>
                        {assignments.classSubjects.length > 0 && (
                            <div className={styles.assignBox}>
                                <strong>
                                    Subjects ({assignments.classSubjects.length})
                                </strong>

                                <ul>
                                    {assignments.classSubjects.map((item) => (
                                        <li key={item.id}>
                                            {item.subject?.name || "Subject"} —{" "}
                                            {item.class?.name || "Class"}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {assignments.classes.length > 0 && (
                            <div className={styles.assignBox}>
                                <strong>
                                    Class teacher of ({assignments.classes.length})
                                </strong>

                                <ul>
                                    {assignments.classes.map((item) => (
                                        <li key={item.id}>
                                            {item.name} ({item.code})
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {assignments.total > 0 && (
                            <div className={styles.formGroup}>
                                <label>Replacement teacher</label>

                                <select
                                    value={replacementId}
                                    onChange={(event) => setReplacementId(event.target.value)}
                                    disabled={busy || teachersQuery.isPending}
                                >
                                    <option value="">
                                        {teachersQuery.isPending
                                            ? "Loading teachers..."
                                            : "Select teacher"}
                                    </option>

                                    {options.map((item) => {
                                        const busy = needsClassTeacher
                                            ? busyByTeacher.get(String(item.id))
                                            : null;

                                        return (
                                            <option
                                                key={item.id}
                                                value={item.id}
                                                disabled={Boolean(busy)}
                                            >
                                                {item.firstName} {item.lastName} — {item.email}
                                                {busy ? ` (class teacher of ${busy.name})` : ""}
                                            </option>
                                        );
                                    })}
                                </select>

                                {!teachersQuery.isPending && options.length === 0 && (
                                    <span className={styles.hintText}>
                                        No other active verified teacher is available in this
                                        school. Add one first.
                                    </span>
                                )}
                            </div>
                        )}
                    </>
                )}

                <div className={styles.modalActions}>
                    <button type="button" onClick={onClose} disabled={busy}>
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={busy || assignmentsQuery.isPending}
                    >
                        {busy ? "Please wait..." : "Reassign and deactivate"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ReassignTeacherModal;