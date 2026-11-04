import { useState } from "react";
import { toast } from "react-toastify";

import styles from "./ManageTabs.module.css";

import ConfirmModal from "./ConfirmModal";
import FileUploader from "./FileUploader";

import {
  deleteAttachment,
  downloadAttachment,
  uploadAttachments,
} from "../../../api/assessmentApi";

import {
  useAssessmentAction,
  useAssessmentQuestions,
} from "../hooks/useAssessmentQueries";

import {
  ATTACHMENT_KINDS,
  MODES_WITH_QUESTIONS,
} from "../constants/assessmentConstants";

import { formatBytes, getErrorMessage } from "../utils/assessmentFormat";

const KIND_LABELS = Object.fromEntries(
  ATTACHMENT_KINDS.map((item) => [item.value, item.label])
);

const MAX_PER_ASSESSMENT = 20;

function AttachmentsTab({ assessment }) {
  const hasQuestions = MODES_WITH_QUESTIONS.includes(
    assessment.submissionMode
  );

  const archived = assessment.status === "archived";
  const hasWork = (assessment.submissionCount || 0) > 0;

  const { data: questionsResponse } = useAssessmentQuestions(
    assessment.id,
    hasQuestions
  );

  const questions = questionsResponse?.data || [];

  const [kind, setKind] = useState("resource");
  const [questionId, setQuestionId] = useState("");
  const [files, setFiles] = useState([]);
  const [toDelete, setToDelete] = useState(null);

  // Question files sirf tab jab questions hon aur kisi student ne shuru na kiya ho
  const canAttachToQuestion = hasQuestions && questions.length > 0 && !hasWork;

  const generalFiles = assessment.attachments || [];

  const questionFiles = questions.flatMap((question, index) =>
    (question.attachments || []).map((file) => ({
      ...file,
      questionNumber: index + 1,
    }))
  );

  const totalFiles = generalFiles.length + questionFiles.length;

  const upload = useAssessmentAction(
    () =>
      uploadAttachments(
        assessment.id,
        {
          kind,
          questionId: kind === "question" ? questionId : undefined,
        },
        files
      ),
    { onSuccess: () => setFiles([]) }
  );

  const remove = useAssessmentAction((attachmentId) =>
    deleteAttachment(attachmentId)
  );

  const handleUpload = () => {
    if (files.length === 0) {
      toast.error("Choose at least one file first.");
      return;
    }

    if (kind === "question" && !questionId) {
      toast.error("Choose the question this file belongs to.");
      return;
    }

    upload.mutate();
  };

  const handleDownload = async (file) => {
    try {
      await downloadAttachment(file.id, file.originalName);
    } catch (error) {
      toast.error(getErrorMessage(error, "Download failed."));
    }
  };

  const confirmDelete = () => {
    remove.mutate(toDelete.id, { onSettled: () => setToDelete(null) });
  };

  const renderRow = (file, extra) => (
    <li key={file.id} className={styles.fileRow}>
      <span className={styles.fileName}>{file.originalName}</span>

      <span className={styles.chip}>{extra}</span>

      <span className={styles.muted}>{formatBytes(file.sizeBytes)}</span>

      <button
        type="button"
        className={styles.small}
        onClick={() => handleDownload(file)}
      >
        Download
      </button>

      {!archived && (
        <button
          type="button"
          className={`${styles.small} ${styles.smallDanger}`}
          onClick={() => setToDelete(file)}
        >
          Delete
        </button>
      )}
    </li>
  );

  return (
    <>
      <div className={styles.card}>
        <div>
          <h3 className={styles.title}>Add files</h3>

          <p className={styles.subtitle}>
            Reading material, instruction sheets, or a file for one question.
            Students can only download them when they can see the assessment.
            File used by a question opens only after the student starts.
          </p>
        </div>

        {archived ? (
          <div className={styles.notice}>
            Files cannot be added to an archived assessment.
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              <div className={styles.field}>
                <label className={styles.label}>Kind of file</label>

                <select
                  className={styles.select}
                  value={kind}
                  onChange={(event) => setKind(event.target.value)}
                >
                  {ATTACHMENT_KINDS.filter(
                    (item) => item.value !== "question" || canAttachToQuestion
                  ).map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {kind === "question" && (
                <div className={styles.field}>
                  <label className={styles.label}>Question</label>

                  <select
                    className={styles.select}
                    value={questionId}
                    onChange={(event) => setQuestionId(event.target.value)}
                  >
                    <option value="">Select a question</option>

                    {questions.map((question, index) => (
                      <option key={question.id} value={question.id}>
                        {index + 1}. {question.questionText.slice(0, 60)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <FileUploader
              files={files}
              onChange={setFiles}
              onError={(message) => toast.error(message)}
              disabled={upload.isPending}
            />

            <span className={styles.muted}>
              {totalFiles} of {MAX_PER_ASSESSMENT} files used.
            </span>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.primary}
                onClick={handleUpload}
                disabled={upload.isPending || files.length === 0}
              >
                {upload.isPending ? "Uploading..." : "Upload"}
              </button>
            </div>
          </>
        )}
      </div>

      <div className={styles.card}>
        <h3 className={styles.title}>Assessment files ({generalFiles.length})</h3>

        {generalFiles.length === 0 ? (
          <span className={styles.muted}>No files yet.</span>
        ) : (
          <ul className={styles.fileList}>
            {generalFiles.map((file) =>
              renderRow(file, KIND_LABELS[file.kind] || file.kind)
            )}
          </ul>
        )}
      </div>

      {hasQuestions && (
        <div className={styles.card}>
          <h3 className={styles.title}>
            Question files ({questionFiles.length})
          </h3>

          {questionFiles.length === 0 ? (
            <span className={styles.muted}>No question files yet.</span>
          ) : (
            <ul className={styles.fileList}>
              {questionFiles.map((file) =>
                renderRow(file, `Question ${file.questionNumber}`)
              )}
            </ul>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(toDelete)}
        danger
        title="Delete this file?"
        message={toDelete ? `"${toDelete.originalName}" will be removed.` : ""}
        confirmText="Delete"
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}

export default AttachmentsTab;