import { useState } from "react";
import { toast } from "react-toastify";

import useSubmission from "../hook/useSubmission";
import styles from "./SubmissionForm.module.css";

function SubmissionForm({ assignmentId }) {
  const {
    submitAssignment,
    submitting,
  } = useSubmission(assignmentId);

  const [content, setContent] = useState("");
  const [files, setFiles] = useState([]);

  // =====================================================
  // FILE CHANGE
  // =====================================================

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(
      event.target.files
    );

    if (selectedFiles.length > 5) {
      toast.error(
        "You can upload a maximum of 5 files."
      );

      event.target.value = "";
      return;
    }

    setFiles(selectedFiles);
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!content.trim() && files.length === 0) {
      toast.error(
        "Please write something or attach at least one file."
      );
      return;
    }

    try {
      const formData = new FormData();

      formData.append(
        "content",
        content.trim()
      );

      files.forEach((file) => {
        formData.append("files", file);
      });

      await submitAssignment(formData);

      toast.success(
        "Assignment submitted successfully."
      );

      setContent("");
      setFiles([]);
      
      // Reset file input
      event.target.reset();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to submit assignment."
      );
    }
  };

  // =====================================================
  // REMOVE FILE
  // =====================================================

  const handleRemoveFile = (indexToRemove) => {
    setFiles((currentFiles) =>
      currentFiles.filter(
        (_, index) => index !== indexToRemove
      )
    );
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>
            Your Submission
          </span>

          <h2>Submit Assignment</h2>

          <p>
            Write your answer below or attach
            your assignment files.
          </p>
        </div>
      </div>

      <form
        className={styles.form}
        onSubmit={handleSubmit}
      >
        {/* CONTENT */}

        <div className={styles.field}>
          <label htmlFor="submission-content">
            Your Answer
          </label>

          <textarea
            id="submission-content"
            value={content}
            onChange={(event) =>
              setContent(event.target.value)
            }
            placeholder="Write your assignment answer here..."
            rows={7}
            disabled={submitting}
          />
        </div>

        {/* FILE UPLOAD */}

        <div className={styles.field}>
          <label htmlFor="submission-files">
            Attach Files
          </label>

          <input
            id="submission-files"
            type="file"
            multiple
            onChange={handleFileChange}
            disabled={submitting}
          />

          <span className={styles.helpText}>
            You can upload up to 5 files.
            Maximum 10 MB per file.
          </span>
        </div>

        {/* SELECTED FILES */}

        {files.length > 0 && (
          <div className={styles.fileList}>
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className={styles.fileItem}
              >
                <div>
                  <strong>
                    {file.name}
                  </strong>

                  <span>
                    {(file.size / 1024 / 1024).toFixed(
                      2
                    )}{" "}
                    MB
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleRemoveFile(index)
                  }
                  disabled={submitting}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* SUBMIT */}

        <div className={styles.actions}>
          <button
            type="submit"
            className={styles.submitButton}
            disabled={submitting}
          >
            {submitting
              ? "Submitting..."
              : "Submit Assignment"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default SubmissionForm;