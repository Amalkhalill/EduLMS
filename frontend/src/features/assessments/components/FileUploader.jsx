import { useRef } from "react";

import styles from "./FileUploader.module.css";

import { UPLOAD_LIMITS } from "../constants/assessmentConstants";
import { formatBytes } from "../utils/assessmentFormat";

const ALLOWED_EXTENSIONS = UPLOAD_LIMITS.accept.split(",");

const getExtension = (name = "") => {
  const index = name.lastIndexOf(".");

  return index === -1 ? "" : name.slice(index).toLowerCase();
};

// files: File objects ki array (parent state)
// onChange(newFilesArray), onError(message)
function FileUploader({
  files = [],
  onChange,
  onError,
  maxFiles = UPLOAD_LIMITS.maxFiles,
  disabled = false,
  label = "Choose files",
}) {
  const inputRef = useRef(null);

  const handleSelect = (event) => {
    const picked = Array.from(event.target.files || []);

    // Same file dobara chunne ke liye input reset
    event.target.value = "";

    if (picked.length === 0) return;

    const accepted = [];

    for (const file of picked) {
      if (!ALLOWED_EXTENSIONS.includes(getExtension(file.name))) {
        onError?.(
          `"${file.name}" is not allowed. Use PDF, images, Word, PowerPoint or Excel.`
        );
        continue;
      }

      if (file.size > UPLOAD_LIMITS.maxFileSizeMB * 1024 * 1024) {
        onError?.(
          `"${file.name}" is larger than ${UPLOAD_LIMITS.maxFileSizeMB} MB.`
        );
        continue;
      }

      accepted.push(file);
    }

    const merged = [...files, ...accepted];

    if (merged.length > maxFiles) {
      onError?.(`You can select at most ${maxFiles} file(s).`);
      onChange?.(merged.slice(0, maxFiles));
      return;
    }

    onChange?.(merged);
  };

  const removeAt = (index) => {
    onChange?.(files.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.wrapper}>
      <input
        ref={inputRef}
        type="file"
        multiple={maxFiles > 1}
        accept={UPLOAD_LIMITS.accept}
        onChange={handleSelect}
        className={styles.hiddenInput}
        disabled={disabled}
      />

      <button
        type="button"
        className={styles.pick}
        onClick={() => inputRef.current?.click()}
        disabled={disabled || files.length >= maxFiles}
      >
        {label}
      </button>

      <span className={styles.hint}>
        Max {maxFiles} file(s), {UPLOAD_LIMITS.maxFileSizeMB} MB each. PDF,
        images, Word, PowerPoint, Excel.
      </span>

      {files.length > 0 && (
        <ul className={styles.list}>
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className={styles.item}>
              <span className={styles.name}>{file.name}</span>
              <span className={styles.size}>{formatBytes(file.size)}</span>

              <button
                type="button"
                className={styles.remove}
                onClick={() => removeAt(index)}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FileUploader;