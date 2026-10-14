import { useState } from "react";

import useClassSubjects from "../../classSubjects/hook/useClassSubjects";

import styles from "./AssignmentForm.module.css";

function AssignmentForm({ onSubmit, loading = false }) {
  const {
    classSubjects,
    loading: classSubjectsLoading,
  } = useClassSubjects();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    classSubjectId: "",
    dueDate: "",
    totalMarks: "",
  });

  const [files, setFiles] = useState([]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);

    if (selectedFiles.length > 5) {
      alert("You can upload maximum 5 files.");
      event.target.value = "";
      return;
    }

    setFiles(selectedFiles);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const data = new FormData();

    data.append("title", formData.title.trim());
    data.append("description", formData.description.trim());
    data.append("classSubjectId", formData.classSubjectId);
    data.append("dueDate", formData.dueDate);
    data.append("totalMarks", formData.totalMarks);

    files.forEach((file) => {
      data.append("files", file);
    });

    await onSubmit(data);
  };

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
    >
      {/* TITLE */}
      <div className={styles.formGroup}>
        <label htmlFor="title">
          Assignment Title
        </label>

        <input
          id="title"
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter assignment title"
          required
        />
      </div>

      {/* DESCRIPTION */}
      <div className={styles.formGroup}>
        <label htmlFor="description">
          Description
        </label>

        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter assignment description"
          rows="5"
        />
      </div>

      {/* CLASS SUBJECT */}
      <div className={styles.formGroup}>
        <label htmlFor="classSubjectId">
          Class & Subject
        </label>

        <select
          id="classSubjectId"
          name="classSubjectId"
          value={formData.classSubjectId}
          onChange={handleChange}
          required
          disabled={classSubjectsLoading}
        >
          <option value="">
            {classSubjectsLoading
              ? "Loading..."
              : "Select Class & Subject"}
          </option>

          {classSubjects.map((classSubject) => (
            <option
              key={classSubject.id}
              value={classSubject.id}
            >
              {classSubject.class?.name || "N/A"} —{" "}
              {classSubject.subject?.name || "N/A"}
            </option>
          ))}
        </select>
      </div>

      {/* DUE DATE */}
      <div className={styles.formRow}>
        <div className={styles.formGroup}>
          <label htmlFor="dueDate">
            Due Date
          </label>

          <input
            id="dueDate"
            type="datetime-local"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            required
          />
        </div>

        {/* TOTAL MARKS */}
        <div className={styles.formGroup}>
          <label htmlFor="totalMarks">
            Total Marks
          </label>

          <input
            id="totalMarks"
            type="number"
            name="totalMarks"
            value={formData.totalMarks}
            onChange={handleChange}
            min="1"
            placeholder="e.g. 100"
            required
          />
        </div>
      </div>

      {/* FILES */}
      <div className={styles.formGroup}>
        <label htmlFor="files">
          Attachments
        </label>

        <input
          id="files"
          className={styles.fileInput}
          type="file"
          multiple
          onChange={handleFileChange}
        />

        <small className={styles.fileHelp}>
          Maximum 5 files.
        </small>

        {files.length > 0 && (
          <ul className={styles.fileList}>
            {files.map((file) => (
              <li
                key={`${file.name}-${file.size}`}
              >
                {file.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* SUBMIT */}
      <button
        className={styles.submitButton}
        type="submit"
        disabled={loading}
      >
        {loading
          ? "Creating Assignment..."
          : "Create Assignment"}
      </button>
    </form>
  );
}

export default AssignmentForm;