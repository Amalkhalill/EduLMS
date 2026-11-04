import { useEffect, useRef, useState } from "react";

import styles from "./AttemptTimer.module.css";

import { formatDuration } from "../utils/assessmentFormat";

// remainingSeconds: server se aaya hua baqi waqt (null = timer nahi)
// Naya server waqt aaye to parent `key` badal de.
function AttemptTimer({ remainingSeconds, onExpire }) {
  const hasTimer = remainingSeconds !== null && remainingSeconds !== undefined;

  const deadlineRef = useRef(0);
  const firedRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  const [left, setLeft] = useState(hasTimer ? remainingSeconds : 0);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!hasTimer) return undefined;

    deadlineRef.current = Date.now() + remainingSeconds * 1000;
    firedRef.current = false;

    const tick = () => {
      const next = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000)
      );

      setLeft(next);

      if (next <= 0 && !firedRef.current) {
        firedRef.current = true;
        onExpireRef.current?.();
      }
    };

    tick();

    const timer = setInterval(tick, 500);

    return () => clearInterval(timer);
  }, [hasTimer, remainingSeconds]);

  if (!hasTimer) return null;

  const level = left <= 60 ? styles.danger : left <= 300 ? styles.warning : "";

  return (
    <div className={`${styles.timer} ${level}`} aria-live="polite">
      <span className={styles.label}>Time left</span>
      <strong>{formatDuration(left)}</strong>
    </div>
  );
}

export default AttemptTimer;