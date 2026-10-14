import { MdAdd } from "react-icons/md";

import styles from "./DashboardHeader.module.css";

function DashboardHeader({
  title,
  subtitle,
  buttonText,
  onButtonClick,
}) {
  return (
    <section className={styles.header}>

      <div className={styles.content}>

        <h1 className={styles.title}>
          {title}
        </h1>

        <p className={styles.subtitle}>
          {subtitle}
        </p>

      </div>


      {buttonText && (
        <button
          className={styles.button}
          type="button"
          onClick={onButtonClick}
        >

          <MdAdd />

          <span>
            {buttonText}
          </span>

        </button>
      )}

    </section>
  );
}

export default DashboardHeader;