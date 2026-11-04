
import { useState } from "react";
import styles from "./AuthLayout.module.css";

function AuthLayout({
  icon,
  title,
  subtitle,
  children,
  footer,
  isSchoolBranding = false,
}) {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        {icon && (
          <div
            className={
              isSchoolBranding
                ? styles.brandingWrapper
                : styles.iconWrapper
            }
          >
            {icon}
          </div>
        )}

        <header className={styles.header}>
          <h1 className={styles.title}>{title}</h1>

          {subtitle && (
            <p className={styles.subtitle}>{subtitle}</p>
          )}
        </header>

        {children}

        {footer && (
          <div className={styles.footer}>{footer}</div>
        )}
      </section>
    </main>
  );
}

export default AuthLayout;
