import { useEffect, useRef, useState } from "react";

import {
  MdEdit,
  MdVisibility,
  MdMoreVert,
  MdPowerSettingsNew,
} from "react-icons/md";

import styles from "./SchoolRow.module.css";

function SchoolRow({
  school,
  onEdit,
  onView,
  onActivate,
  onDeactivate,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useRef(null);

  // ============================================
  // CLOSE MENU WHEN CLICKING OUTSIDE
  // ============================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // ============================================
  // STATUS CLASS
  // ============================================

  const statusClass =
    school.status === "active"
      ? styles.statusActive
      : school.status === "inactive"
        ? styles.statusInactive
        : styles.statusPending;

  // ============================================
  // MENU ACTIONS
  // ============================================

  const handleView = () => {
    setMenuOpen(false);
    onView(school);
  };

  const handleEdit = () => {
    setMenuOpen(false);
    onEdit(school);
  };

  const handleStatusChange = () => {
    setMenuOpen(false);

    if (school.status === "active") {
      onDeactivate(school.id);
    } else {
      onActivate(school.id);
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <tr className={styles.row}>

      {/* ==========================================
          SCHOOL NAME
      ========================================== */}

      <td
        className={`${styles.cell} ${styles.schoolName}`}
        title={school.name}
      >
        <div className={styles.schoolInfo}>
          <span className={styles.schoolTitle}>
            {school.name}
          </span>
        </div>
      </td>

      {/* ==========================================
          CODE
      ========================================== */}

      <td
        className={`${styles.cell} ${styles.codeCell}`}
      >
        <span className={styles.code}>
          {school.code || "-"}
        </span>
      </td>

      {/* ==========================================
          EMAIL
      ========================================== */}

      <td
        className={`${styles.cell} ${styles.email}`}
        title={school.email}
      >
        <span className={styles.emailText}>
          {school.email}
        </span>
      </td>

      {/* ==========================================
          PHONE
      ========================================== */}

      <td
        className={`${styles.cell} ${styles.phoneCell} ${
          school.phone
            ? styles.phone
            : styles.emptyValue
        }`}
      >
        {school.phone || "-"}
      </td>

      {/* ==========================================
          STATUS
      ========================================== */}

      <td
        className={`${styles.cell} ${styles.statusCell}`}
      >
        <span
          className={`${styles.status} ${statusClass}`}
        >
          <span className={styles.statusDot} />

          {school.status}
        </span>
      </td>

      {/* ==========================================
          CREATED DATE
      ========================================== */}

      <td
        className={`${styles.cell} ${styles.createdCell}`}
      >
        <span className={styles.date}>
          {school.createdAt
            ? new Date(
                school.createdAt
              ).toLocaleDateString()
            : "-"}
        </span>
      </td>

      {/* ==========================================
          ACTIONS
      ========================================== */}

      <td
        className={`${styles.cell} ${styles.actionsCell}`}
      >
        <div
          className={styles.actionMenu}
          ref={menuRef}
        >
          {/* THREE DOT BUTTON */}

          <button
            className={styles.menuButton}
            type="button"
            title="More actions"
            aria-label={`More actions for ${school.name}`}
            aria-expanded={menuOpen}
            onClick={() =>
              setMenuOpen(
                (previous) => !previous
              )
            }
          >
            <MdMoreVert />
          </button>

          {/* DROPDOWN MENU */}

          {menuOpen && (
            <div
              className={styles.dropdown}
              role="menu"
            >
              {/* VIEW */}

              <button
                className={styles.dropdownItem}
                type="button"
                role="menuitem"
                onClick={handleView}
              >
                <MdVisibility
                  className={styles.itemIcon}
                />

                <span>View School</span>
              </button>

              {/* EDIT */}

              <button
                className={styles.dropdownItem}
                type="button"
                role="menuitem"
                onClick={handleEdit}
              >
                <MdEdit
                  className={styles.itemIcon}
                />

                <span>Edit School</span>
              </button>

              {/* ACTIVATE / DEACTIVATE */}

              <button
                className={`${styles.dropdownItem} ${
                  school.status === "active"
                    ? styles.dangerItem
                    : styles.successItem
                }`}
                type="button"
                role="menuitem"
                onClick={handleStatusChange}
              >
                <MdPowerSettingsNew
                  className={styles.itemIcon}
                />

                <span>
                  {school.status === "active"
                    ? "Deactivate School"
                    : "Activate School"}
                </span>
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

export default SchoolRow;