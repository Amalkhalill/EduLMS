import { useEffect, useState } from "react";

import styles from "./ClassSubjectForm.module.css";

function ClassSubjectForm({
    selectedClass,
    subjects,
    teachers,
    onSubmit,
    onCancel,
}) {
    const [formData, setFormData] = useState({
        classId: "",
        subjectId: "",
        teacherId: "",
        autoEnrollStudents: true,
    });

    const [submitting, setSubmitting] = useState(false);

    // Set selected class
    useEffect(() => {
        setFormData((prev) => ({
            ...prev,
            classId: selectedClass?.id || "",
        }));
    }, [selectedClass]);

    // Handle input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Submit form
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !formData.classId ||
            !formData.subjectId ||
            !formData.teacherId
        ) {
            return;
        }

        try {
            setSubmitting(true);

            await onSubmit(formData);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={styles.assignPage}>
            <div className={styles.assignCard}>

                {/* Header */}

                <div className={styles.header}>
                    <h1>Assign Subject & Teacher</h1>

                    <p>
                        Assign a subject and teacher to this
                        class.
                    </p>
                </div>

                {/* Form */}

                <form
                    className={styles.form}
                    onSubmit={handleSubmit}
                >
                    {/* Class */}

                    <div className={styles.formGroup}>
                        <label>Class</label>

                        <div
                            className={
                                styles.readOnlyField
                            }
                        >
                            {selectedClass?.name || "-"}

                            {selectedClass?.code &&
                                ` (${selectedClass.code})`}
                        </div>
                    </div>

                    {/* Subject */}

                    <div className={styles.formGroup}>
                        <label htmlFor="subjectId">
                            Subject
                        </label>

                        <select
                            id="subjectId"
                            name="subjectId"
                            value={formData.subjectId}
                            onChange={handleChange}
                            disabled={submitting}
                            required
                        >
                            <option value="">
                                Select Subject
                            </option>

                            {subjects.map((subject) => (
                                <option
                                    key={subject.id}
                                    value={subject.id}
                                >
                                    {subject.name}

                                    {subject.code &&
                                        ` (${subject.code})`}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Teacher */}

                    <div className={styles.formGroup}>
                        <label htmlFor="teacherId">
                            Teacher
                        </label>

                        <select
                            id="teacherId"
                            name="teacherId"
                            value={formData.teacherId}
                            onChange={handleChange}
                            disabled={submitting}
                            required
                        >
                            <option value="">
                                Select Teacher
                            </option>

                            {teachers.map((teacher) => (
                                <option
                                    key={teacher.id}
                                    value={teacher.id}
                                >
                                    {teacher.firstName}{" "}
                                    {teacher.lastName}

                                    {teacher.email &&
                                        ` — ${teacher.email}`}
                                </option>
                            ))}
                        </select>
                    </div>




                    <label className={styles.checkRow}>
                        <input
                            type="checkbox"
                            checked={formData.autoEnrollStudents}
                            disabled={submitting}
                            onChange={(event) =>
                                setFormData((previous) => ({
                                    ...previous,
                                    autoEnrollStudents: event.target.checked,
                                }))
                            }
                        />
                        Enroll all active students of this class in this subject
                    </label>
                    {/* Actions */}

                    <div className={styles.actions}>
                        <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={onCancel}
                            disabled={submitting}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={submitting}
                        >
                            {submitting
                                ? "Assigning..."
                                : "Assign Subject & Teacher"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ClassSubjectForm;