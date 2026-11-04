import { useState } from "react";
import { toast } from "react-toastify";

import styles from "./QuestionInput.module.css";

import FileUploader from "./FileUploader";

import { formatBytes, formatMarks } from "../utils/assessmentFormat";

// =====================================================
// FILE SLOT
// files: is jagah ki maujooda uploaded files
// onUpload(filesArray) -> Promise<boolean>
// =====================================================

export function FileSlot({
  files = [],
  maxFiles,
  disabled = false,
  onUpload,
  onDelete,
  onDownload,
}) {
  const [pending, setPending] = useState([]);
  const [busy, setBusy] = useState(false);

  const remaining = Math.max(0, maxFiles - files.length);

  const handleUpload = async () => {
    if (pending.length === 0) return;

    setBusy(true);

    const ok = await onUpload(pending);

    setBusy(false);

    if (ok) setPending([]);
  };

  return (
    <div className={styles.fileSlot}>
      {files.length > 0 && (
        <ul className={styles.fileList}>
          {files.map((file) => (
            <li key={file.id} className={styles.fileRow}>
              <span className={styles.fileName}>{file.originalName}</span>
              <span className={styles.muted}>{formatBytes(file.sizeBytes)}</span>

              <button
                type="button"
                className={styles.small}
                onClick={() => onDownload(file)}
              >
                Download
              </button>

              <button
                type="button"
                className={`${styles.small} ${styles.smallDanger}`}
                onClick={() => onDelete(file)}
                disabled={disabled || busy}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      {remaining > 0 ? (
        <>
          <FileUploader
            files={pending}
            onChange={setPending}
            onError={(message) => toast.error(message)}
            maxFiles={remaining}
            disabled={disabled || busy}
          />

          {pending.length > 0 && (
            <div>
              <button
                type="button"
                className={styles.upload}
                onClick={handleUpload}
                disabled={disabled || busy}
              >
                {busy ? "Uploading..." : "Upload selected files"}
              </button>
            </div>
          )}
        </>
      ) : (
        <span className={styles.muted}>
          Maximum of {maxFiles} file(s) reached. Delete one to add another.
        </span>
      )}
    </div>
  );
}

// =====================================================
// QUESTION INPUT
// answer: { selectedOptionIds?, answerText? }
// onChange(patch): patch ya to { selectedOptionIds } ya { answerText }
// =====================================================

function QuestionInput({
  question,
  index,
  answer = {},
  files = [],
  maxFiles = 1,
  disabled = false,
  error = false,
  onChange,
  onUpload,
  onDeleteFile,
  onDownloadFile,
  onDownloadAttachment,
}) {
  const selected = answer.selectedOptionIds || [];
  const negative = Number(question.negativeMarks || 0);

  const toggleMulti = (optionId) => {
    const next = selected.includes(optionId)
      ? selected.filter((id) => id !== optionId)
      : [...selected, optionId];

    onChange({ selectedOptionIds: next });
  };

  return (
    <div
      id={`question-${question.id}`}
      className={`${styles.question} ${error ? styles.questionError : ""}`}
    >
      <div className={styles.top}>
        <span className={styles.number}>{index + 1}</span>

        <span className={styles.marks}>
          {formatMarks(question.marks)} mark(s)
          {negative > 0 && ` · -${formatMarks(negative)} for a wrong answer`}
        </span>

        {question.isRequired ? (
          <span className={styles.required}>Required</span>
        ) : (
          <span className={styles.muted}>Optional</span>
        )}
      </div>

      <p className={styles.text}>{question.questionText}</p>

      {(question.attachments || []).length > 0 && (
        <div className={styles.attachments}>
          {question.attachments.map((file) => (
            <button
              key={file.id}
              type="button"
              className={styles.small}
              onClick={() => onDownloadAttachment(file)}
            >
              ⬇ {file.originalName}
            </button>
          ))}
        </div>
      )}

      {/* ---------- single choice / true false ---------- */}
      {(question.type === "mcq_single" || question.type === "true_false") && (
        <div className={styles.options}>
          {(question.options || []).map((option) => (
            <label
              key={option.id}
              className={`${styles.option} ${
                selected.includes(option.id) ? styles.optionOn : ""
              }`}
            >
              <input
                type="radio"
                name={`q-${question.id}`}
                checked={selected.includes(option.id)}
                disabled={disabled}
                onChange={() => onChange({ selectedOptionIds: [option.id] })}
              />
              {option.optionText}
            </label>
          ))}

          {!question.isRequired && selected.length > 0 && (
            <div>
              <button
                type="button"
                className={styles.small}
                disabled={disabled}
                onClick={() => onChange({ selectedOptionIds: [] })}
              >
                Clear my choice
              </button>
            </div>
          )}
        </div>
      )}

      {/* ---------- multiple choice ---------- */}
      {question.type === "mcq_multiple" && (
        <div className={styles.options}>
          <span className={styles.muted}>Select all that apply.</span>

          {(question.options || []).map((option) => (
            <label
              key={option.id}
              className={`${styles.option} ${
                selected.includes(option.id) ? styles.optionOn : ""
              }`}
            >
              <input
                type="checkbox"
                checked={selected.includes(option.id)}
                disabled={disabled}
                onChange={() => toggleMulti(option.id)}
              />
              {option.optionText}
            </label>
          ))}
        </div>
      )}

      {/* ---------- short answer ---------- */}
      {question.type === "short_answer" && (
        <input
          className={styles.input}
          value={answer.answerText || ""}
          disabled={disabled}
          maxLength={20000}
          placeholder="Type your answer"
          onChange={(event) => onChange({ answerText: event.target.value })}
        />
      )}

      {/* ---------- long answer ---------- */}
      {question.type === "long_answer" && (
        <textarea
          className={styles.textarea}
          rows={7}
          value={answer.answerText || ""}
          disabled={disabled}
          maxLength={20000}
          placeholder="Write your answer"
          onChange={(event) => onChange({ answerText: event.target.value })}
        />
      )}

      {/* ---------- file upload ---------- */}
      {question.type === "file_upload" && (
        <FileSlot
          files={files}
          maxFiles={maxFiles}
          disabled={disabled}
          onUpload={(picked) => onUpload(question.id, picked)}
          onDelete={onDeleteFile}
          onDownload={onDownloadFile}
        />
      )}

      {error && (
        <span className={styles.errorText}>
          This question must be answered before you submit.
        </span>
      )}
    </div>
  );
}

export default QuestionInput;