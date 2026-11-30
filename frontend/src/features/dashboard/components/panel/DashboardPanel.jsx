import styles from "./DashboardPanel.module.css";

function DashboardPanel({ title, subtitle, emptyText, isEmpty, children }) {
  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>

      {isEmpty ? <div className={styles.empty}>{emptyText}</div> : children}
    </section>
  );
}

export default DashboardPanel;