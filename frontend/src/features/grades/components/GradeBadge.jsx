import styles from "./GradeBadge.module.css";

const CLASS_BY_LETTER = {
  "A+": styles.a,
  A: styles.a,
  B: styles.b,
  C: styles.c,
  D: styles.d,
  F: styles.f,
  T:styles.t
};

function GradeBadge({ letter }) {
  if (!letter) return <span className={styles.none}>—</span>;

  return <span className={`${styles.badge} ${CLASS_BY_LETTER[letter] || ""}`}>{letter}</span>;
}

export default GradeBadge;