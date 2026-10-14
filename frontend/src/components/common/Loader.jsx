import styles from "./Loader.module.css";

function Loader() {
  return (
    <div className={styles.loading}>
      <div className={styles.spinner} />
    </div>
  );
}

export default Loader;