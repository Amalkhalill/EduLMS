import { useNavigate } from "react-router-dom";

import styles from "./ComingSoon.module.css";


function NotFound() {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <span className={styles.badge}>404</span>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist or was moved.</p>

        <button
          type="button"
          className={styles.badge}
          style={{ marginTop: 16, border: 0, cursor: "pointer" }}
          onClick={() => navigate("/dashboard")}
        >
          Back to dashboard
        </button>
      </div>
    </div>
  );
}

export default NotFound;