
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
// 
import useMyBranding from "../../hooks/useMyBranding";
import { API_ORIGIN as API_BASE_URL } from "../../../../config/env";

import styles from "./Sidebar.module.css";
// import { getMyBranding } from "../../../../api/brandingApi";

import {
  MdMenuBook,
  MdDashboard,
  MdSchool,
  MdPayments,
  MdPeople,
  MdSettings,
  MdHistory,
  MdGroups,
  MdClass,
  MdCalendarMonth,
  MdFactCheck,
  MdCampaign,
  MdAssessment,
  MdAssignment,
  MdClose,
  MdChevronLeft,
  MdChevronRight,
  MdExpandMore,
} from "react-icons/md";

const iconMap = {
  dashboard: MdDashboard,
  school: MdSchool,
  subjects: MdMenuBook,
  classSubjects: MdMenuBook,
  billing: MdPayments,
  users: MdPeople,
  settings: MdSettings,
  logs: MdHistory,
  students: MdGroups,
  teachers: MdPeople,
  classes: MdClass,
  timetable: MdCalendarMonth,
  attendance: MdFactCheck,
  fees: MdPayments,
  reports: MdAssessment,
  announcement: MdCampaign,
  assignments: MdAssignment,
};

// const API_BASE_URL = "http://localhost:5000";

function Sidebar({
  menu,
  role,
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}) {
  const location = useLocation();

  const normalizedRole = String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  const isSuperAdmin = normalizedRole === "super_admin";

  // const {
  //   data: brandingResponse,
  // } = useQuery({
  //   queryKey: ["branding", "me"],
  //   queryFn: getMyBranding,
  //   enabled: Boolean(role),
  //   retry: 1,
  // });


    const { data: brandingResponse } = useMyBranding(Boolean(role));

  const schoolBranding =
    brandingResponse?.data ?? brandingResponse;

  const brandName =
    schoolBranding?.schoolName ||
    (isSuperAdmin ? "EduLMS" : "Your School");

   const logoUrl = schoolBranding?.logoUrl || null;

  const [logoFailed, setLogoFailed] = useState(false);
  const [openMenus, setOpenMenus] = useState({});
  const [selectedMenu, setSelectedMenu] = useState(null);

  const fullLogoUrl = logoUrl
    ? logoUrl.startsWith("http")
      ? logoUrl
      : `${API_BASE_URL}${logoUrl.startsWith("/") ? "" : "/"}${logoUrl}`
    : null;

  useEffect(() => {
    setLogoFailed(false);
  }, [fullLogoUrl]);

  const isChildActive = (item) => {
    if (!item.children) return false;

    return item.children.some(
      (child) => location.pathname === child.path
    );
  };

  useEffect(() => {
    const activeParent = menu.find((item) =>
      isChildActive(item)
    );

    if (activeParent) {
      setSelectedMenu(activeParent.id);
      setOpenMenus({
        [activeParent.id]: true,
      });
    } else {
      setSelectedMenu(null);
      setOpenMenus({});
    }
  }, [location.pathname, menu]);

  const handleSubmenuToggle = (id) => {
    setOpenMenus((prev) => {
      if (prev[id]) {
        setSelectedMenu(null);
        return {};
      }

      setSelectedMenu(id);
      return { [id]: true };
    });
  };

  const handleNormalMenuClick = () => {
    setSelectedMenu(null);
    setOpenMenus({});
    onClose();
  };

  const handleSubmenuChildClick = (parentId) => {
    setSelectedMenu(parentId);
    setOpenMenus({ [parentId]: true });
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className={styles.overlay}
          onClick={onClose}
        />
      )}

      <aside
        className={`${styles.sidebar} ${
          isOpen ? styles.sidebarOpen : ""
        } ${
          isCollapsed ? styles.sidebarCollapsed : ""
        }`}
      >
        <div className={styles.sidebarLogo}>
          <div className={styles.brandContent}>
            <div className={styles.brandLogo}>
              {fullLogoUrl && !logoFailed ? (
                <img
                  src={fullLogoUrl}
                  alt={`${brandName} logo`}
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <MdSchool
                  className={styles.brandFallbackIcon}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className={styles.brandText}>
              <h2 title={brandName}>{brandName}</h2>
              <p>
                {isSuperAdmin
                  ? "SUPER ADMIN"
                  : role || "SCHOOL USER"}
              </p>
            </div>
          </div>

          <button
            type="button"
            className={styles.collapseButton}
            onClick={onToggleCollapse}
            aria-label={
              isCollapsed
                ? "Expand navigation"
                : "Collapse navigation"
            }
          >
            {isCollapsed ? (
              <MdChevronRight />
            ) : (
              <MdChevronLeft />
            )}
          </button>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close navigation"
          >
            <MdClose />
          </button>
        </div>

        <nav className={styles.sidebarMenu}>
          {menu.map((item) => {
            const Icon = iconMap[item.icon];

            if (item.children) {
              const isOpenMenu = Boolean(openMenus[item.id]);
              const hasActiveChild = isChildActive(item);

              const isParentActive =
                selectedMenu === item.id || hasActiveChild;

              return (
                <div
                  key={item.id}
                  className={styles.menuGroup}
                >
                  <button
                    type="button"
                    className={`${styles.sidebarLink} ${
                      isParentActive
                        ? styles.parentActive
                        : ""
                    }`}
                    onClick={() =>
                      handleSubmenuToggle(item.id)
                    }
                    title={
                      isCollapsed ? item.title : undefined
                    }
                  >
                    {Icon && (
                      <Icon className={styles.sidebarIcon} />
                    )}

                    <span className={styles.sidebarTitle}>
                      {item.title}
                    </span>

                    {!isCollapsed && (
                      <MdExpandMore
                        className={`${styles.submenuArrow} ${
                          isOpenMenu
                            ? styles.submenuArrowOpen
                            : ""
                        }`}
                      />
                    )}
                  </button>

                  {!isCollapsed && isOpenMenu && (
                    <div className={styles.submenu}>
                      {item.children.map((child) => {
                        const ChildIcon = iconMap[child.icon];

                        return (
                          <NavLink
                            key={child.id}
                            to={child.path}
                            onClick={() =>
                              handleSubmenuChildClick(item.id)
                            }
                            className={({ isActive }) =>
                              isActive
                                ? `${styles.submenuLink} ${styles.submenuActive}`
                                : styles.submenuLink
                            }
                          >
                            {ChildIcon && (
                              <ChildIcon
                                className={styles.submenuIcon}
                              />
                            )}

                            <span>{child.title}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={handleNormalMenuClick}
                end={item.path === "/dashboard"}
                title={
                  isCollapsed ? item.title : undefined
                }
                className={({ isActive }) =>
                  isActive
                    ? `${styles.sidebarLink} ${styles.active}`
                    : styles.sidebarLink
                }
              >
                {Icon && (
                  <Icon className={styles.sidebarIcon} />
                )}

                <span className={styles.sidebarTitle}>
                  {item.title}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
