import styles from "./ComingSoon.module.css";

function ComingSoon({ title, description }) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <span className={styles.badge}>Coming soon</span>
        <h1>{title}</h1>
        <p>
          {description ||
            "This module is not available yet. It will appear here as soon as it is ready."}
        </p>
      </div>
    </div>
  );
}

export default ComingSoon;