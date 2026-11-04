import styles from "./StatusBadge.module.css";

import {
  GRADING_STATUS_LABELS,
  STATUS_LABELS,
  WINDOW_LABELS,
} from "../constants/assessmentConstants";

// kind = "status" (draft/published...), "window" (open/late...),
//        "grading" (pending/graded...)
const LABELS = {
  status: STATUS_LABELS,
  window: WINDOW_LABELS,
  grading: GRADING_STATUS_LABELS,
};

function StatusBadge({ value, kind = "status" }) {
  if (!value) return null;

  const label = LABELS[kind]?.[value] || value;

  return (
    <span className={`${styles.badge} ${styles[value] || styles.neutral}`}>
      <span className={styles.dot} />
      {label}
    </span>
  );
}

export default StatusBadge;