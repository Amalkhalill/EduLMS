import { useEffect, useState } from "react";

import styles from "./StudentSubjectForm.module.css";

function StudentSubjectForm({
    students,
    classSubjects,
    onSubmit,
    onCancel,
}) {
    const [formData, setFormData] = useState({
        studentId: "",
        classSubjectId: "",
    });

    const [submitting, setSubmitting] = useState(false);

    // Get the already selected student
    const selectedStudent = students?.[0];

    // Set studentId when student data arrives
    useEffect(() => {
        if (selectedStudent?.id) {
            setFormData((prev) => ({
                ...prev,
                studentId: selectedStudent.id,
            }));
        }
    }, [selectedStudent]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !formData.studentId ||
            !formData.classSubjectId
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

    // Student data is still loading
    const studentLoading =
        !students || students.length === 0;

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <h1>Enroll Student</h1>

                    <p>
                        Enroll a student in a class subject.
                    </p>
                </div>

                <form
                    className={styles.form}
                    onSubmit={handleSubmit}
                >
                    {/* STUDENT */}

                    <div className={styles.formGroup}>
                        <label>Student</label>

                        {studentLoading ? (
                            <div className={styles.loaderContainer}>
                                <span
                                    className={styles.loader}
                                ></span>

                                <span>
                                    Loading...
                                </span>
                            </div>
                        ) : (
                            <div
                                className={
                                    styles.selectedStudent
                                }
                            >
                                <span>
                                    {selectedStudent.firstName}{" "}
                                    {selectedStudent.lastName}
                                </span>

                                {selectedStudent.email && (
                                    <span
                                        className={
                                            styles.studentEmail
                                        }
                                    >
                                        {selectedStudent.email}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* CLASS SUBJECT */}

                    <div className={styles.formGroup}>
                        <label htmlFor="classSubjectId">
                            Subject
                        </label>

                        <select
                            id="classSubjectId"
                            name="classSubjectId"
                            value={
                                formData.classSubjectId
                            }
                            onChange={handleChange}
                            disabled={submitting}
                            required
                        >
                            <option value="">
                                Select Subject
                            </option>

                            {classSubjects?.map(
                                (classSubject) => (
                                    <option
                                        key={
                                            classSubject.id
                                        }
                                        value={
                                            classSubject.id
                                        }
                                    >
                                        {classSubject.subject
                                            ?.name || "-"}{" "}
                                        —{" "}
                                        {classSubject.class
                                            ?.name || "-"}
                                    </option>
                                )
                            )}
                        </select>
                    </div>

                    {/* ACTIONS */}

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
                            disabled={
                                submitting ||
                                studentLoading
                            }
                        >
                            {submitting
                                ? "Enrolling..."
                                : "Enroll Student"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default StudentSubjectForm;