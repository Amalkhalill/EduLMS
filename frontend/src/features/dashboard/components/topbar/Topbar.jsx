import { useState } from "react";
import {
  MdNotifications,
  MdMenu,
  MdDarkMode,
  MdLightMode,
} from "react-icons/md";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import styles from "./Topbar.module.css";
import ProfileDropdown from "./ProfileDropdown";

import { useAuth } from "../../../auth/context/AuthContext";
import useSchools from "../../../school/hooks/useSchools";
import useNotifications from "../../../notifications/hook/useNotifications";
import { useUnreadNotificationCount } from "../../../notifications/hook/useNotifications";

function Topbar({ onMenuOpen }) {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, updateTheme } = useAuth();

  const isSuperAdmin = user?.role === "super_admin";
  const isDark = user?.themePreference === "dark";

  const [themeSaving, setThemeSaving] = useState(false);

  // Only Super Admin needs the complete schools list.
  const { schools } = useSchools({
    enabled: isSuperAdmin,
  });

  // const { unreadCount } = useNotifications();
  const { unreadCount } = useUnreadNotificationCount();

  // Get current URL path.
  const path = location.pathname.split("/").filter(Boolean);

  // Find the school from the URL.
  const isSchoolRoute =
    path[0] === "dashboard" && path[1] === "schools";

  const schoolId = isSchoolRoute ? path[2] : null;

  const currentSchool =
    isSuperAdmin && schoolId
      ? schools.find((school) => school.id === schoolId)
      : null;

  // Generate the current page title.
  const getPageTitle = () => {
    if (path.length === 1 && path[0] === "dashboard") {
      return "Dashboard";
    }

    if (
      path.length === 2 &&
      path[0] === "dashboard" &&
      path[1] === "schools"
    ) {
      return "Schools";
    }

    if (path.length === 3 && isSchoolRoute) {
      return currentSchool?.name || "School";
    }

    if (
      path.length === 4 &&
      isSchoolRoute &&
      path[3] === "edit"
    ) {
      return "Edit";
    }

    const lastPart = path[path.length - 1];

    return lastPart
      ? lastPart
          .replace(/-/g, " ")
          .replace(/\b\w/g, (char) => char.toUpperCase())
      : "Dashboard";
  };

  const pageTitle = getPageTitle();

  // Render breadcrumb based on the current route.
  const renderBreadcrumb = () => {
    if (path.length === 1 && path[0] === "dashboard") {
      return (
        <span className={styles.currentPage}>Dashboard</span>
      );
    }

    if (
      path.length === 2 &&
      path[1] === "schools"
    ) {
      return <span className={styles.currentPage}>Schools</span>;
    }

    if (isSchoolRoute && path.length === 3) {
      return (
        <>
          <span className={styles.currentPage}>Schools</span>
          <span className={styles.separator}>/</span>
          <span className={styles.currentPage}>
            {currentSchool?.name || "School"}
          </span>
        </>
      );
    }

    if (
      isSchoolRoute &&
      path.length === 4 &&
      path[3] === "edit"
    ) {
      return (
        <>
          <span className={styles.currentPage}>Schools</span>
          <span className={styles.separator}>/</span>
          <span className={styles.currentPage}>
            {currentSchool?.name || "School"}
          </span>
          <span className={styles.separator}>/</span>
          <span className={styles.currentPage}>Edit</span>
        </>
      );
    }

    return <span className={styles.currentPage}>{pageTitle}</span>;
  };

  const handleNotificationClick = () => {
    navigate("/dashboard/notifications");
  };

  // Theme toggle: UI foran badalti hai, fail ho to rollback + toast.
  const handleThemeToggle = async () => {
    if (themeSaving) return;

    setThemeSaving(true);

    try {
      await updateTheme(isDark ? "light" : "dark");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Could not save your theme preference."
      );
    } finally {
      setThemeSaving(false);
    }
  };

  return (
    <header className={styles.topbar}>
      {/* Mobile navigation */}
      <button
        type="button"
        className={styles.menuButton}
        onClick={onMenuOpen}
        aria-label="Open navigation"
      >
        <MdMenu />
      </button>

      {/* Current page breadcrumb */}
      <div className={styles.pageContext}>
        <span className={styles.breadcrumbHome}>Dashboard</span>

        <span className={styles.separator}>/</span>

        {renderBreadcrumb()}
      </div>

      {/* Theme, notifications and profile */}
      <div className={styles.actions}>
        <button
          className={styles.notificationButton}
          type="button"
          aria-label={
            isDark
              ? "Switch to light theme"
              : "Switch to dark theme"
          }
          title={
            isDark
              ? "Switch to light theme"
              : "Switch to dark theme"
          }
          onClick={handleThemeToggle}
          disabled={themeSaving}
        >
          {isDark ? <MdLightMode /> : <MdDarkMode />}
        </button>

        <button
          className={styles.notificationButton}
          type="button"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          onClick={handleNotificationClick}
        >
          <MdNotifications />

          {unreadCount > 0 && (
            <span className={styles.notificationBadge}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        <ProfileDropdown />
      </div>
    </header>
  );
}

export default Topbar;
// import { MdNotifications, MdMenu } from "react-icons/md";
// import { useLocation, useNavigate } from "react-router-dom";

// import styles from "./Topbar.module.css";
// import ProfileDropdown from "./ProfileDropdown";

// import { useAuth } from "../../../auth/context/AuthContext";
// import useSchools from "../../../school/hooks/useSchools";
// import useNotifications from "../../../notifications/hook/useNotifications";

// function Topbar({ onMenuOpen }) {
//   const location = useLocation();
//   const navigate = useNavigate();

//   const { user } = useAuth();

//   const isSuperAdmin = user?.role === "super_admin";

//   // Only Super Admin needs the complete schools list.
//   const { schools } = useSchools({
//     enabled: isSuperAdmin,
//   });

//   const { unreadCount } = useNotifications();

//   // Get current URL path.
//   const path = location.pathname.split("/").filter(Boolean);

//   // Find the school from the URL.
//   const isSchoolRoute =
//     path[0] === "dashboard" && path[1] === "schools";

//   const schoolId = isSchoolRoute ? path[2] : null;

//   const currentSchool =
//     isSuperAdmin && schoolId
//       ? schools.find((school) => school.id === schoolId)
//       : null;

//   // Generate the current page title.
//   const getPageTitle = () => {
//     if (path.length === 1 && path[0] === "dashboard") {
//       return "Dashboard";
//     }

//     if (
//       path.length === 2 &&
//       path[0] === "dashboard" &&
//       path[1] === "schools"
//     ) {
//       return "Schools";
//     }

//     if (path.length === 3 && isSchoolRoute) {
//       return currentSchool?.name || "School";
//     }

//     if (
//       path.length === 4 &&
//       isSchoolRoute &&
//       path[3] === "edit"
//     ) {
//       return "Edit";
//     }

//     const lastPart = path[path.length - 1];

//     return lastPart
//       ? lastPart
//           .replace(/-/g, " ")
//           .replace(/\b\w/g, (char) => char.toUpperCase())
//       : "Dashboard";
//   };

//   const pageTitle = getPageTitle();

//   // Render breadcrumb based on the current route.
//   const renderBreadcrumb = () => {
//     if (path.length === 1 && path[0] === "dashboard") {
//       return (
//         <span className={styles.currentPage}>Dashboard</span>
//       );
//     }

//     if (
//       path.length === 2 &&
//       path[1] === "schools"
//     ) {
//       return <span className={styles.currentPage}>Schools</span>;
//     }

//     if (isSchoolRoute && path.length === 3) {
//       return (
//         <>
//           <span className={styles.currentPage}>Schools</span>
//           <span className={styles.separator}>/</span>
//           <span className={styles.currentPage}>
//             {currentSchool?.name || "School"}
//           </span>
//         </>
//       );
//     }

//     if (
//       isSchoolRoute &&
//       path.length === 4 &&
//       path[3] === "edit"
//     ) {
//       return (
//         <>
//           <span className={styles.currentPage}>Schools</span>
//           <span className={styles.separator}>/</span>
//           <span className={styles.currentPage}>
//             {currentSchool?.name || "School"}
//           </span>
//           <span className={styles.separator}>/</span>
//           <span className={styles.currentPage}>Edit</span>
//         </>
//       );
//     }

//     return <span className={styles.currentPage}>{pageTitle}</span>;
//   };

//   const handleNotificationClick = () => {
//     navigate("/dashboard/notifications");
//   };

//   return (
//     <header className={styles.topbar}>
//       {/* Mobile navigation */}
//       <button
//         type="button"
//         className={styles.menuButton}
//         onClick={onMenuOpen}
//         aria-label="Open navigation"
//       >
//         <MdMenu />
//       </button>

//       {/* Current page breadcrumb */}
//       <div className={styles.pageContext}>
//         <span className={styles.breadcrumbHome}>Dashboard</span>

//         <span className={styles.separator}>/</span>

//         {renderBreadcrumb()}
//       </div>

//       {/* Notifications and profile */}
//       <div className={styles.actions}>
//         <button
//           className={styles.notificationButton}
//           type="button"
//           aria-label={
//             unreadCount > 0
//               ? `Notifications, ${unreadCount} unread`
//               : "Notifications"
//           }
//           onClick={handleNotificationClick}
//         >
//           <MdNotifications />

//           {unreadCount > 0 && (
//             <span className={styles.notificationBadge}>
//               {unreadCount > 9 ? "9+" : unreadCount}
//             </span>
//           )}
//         </button>

//         <ProfileDropdown />
//       </div>
//     </header>
//   );
// }

// export default Topbar;

// import { MdNotifications, MdMenu } from "react-icons/md";
// import {
//   useLocation,
//   useNavigate,
// } from "react-router-dom";

// import styles from "./Topbar.module.css";
// import ProfileDropdown from "./ProfileDropdown";

// import { useAuth } from "../../../auth/context/AuthContext";

// import useSchools from "../../../school/hooks/useSchools";
// import useNotifications from "../../../notifications/hook/useNotifications";

// function Topbar({ onMenuOpen }) {
//   const location = useLocation();
//   const navigate = useNavigate();

//   // =====================================================
//   // AUTH USER
//   // =====================================================

//   const { user } = useAuth();

//   const isSuperAdmin =
//     user?.role === "super_admin";

//   // =====================================================
//   // SCHOOLS
//   // =====================================================
//   // Only Super Admin needs the complete schools list.
//   // Admin, Teacher and Student already have their
//   // school information inside the authenticated user.

//   const { schools } = useSchools({
//     enabled: isSuperAdmin,
//   });

//   const { unreadCount } =
//     useNotifications();


// console.log(
//  "TOPBAR COUNT",
//  unreadCount
// );

//   // ============================================
//   // GET CURRENT PATH
//   // ============================================

//   const path = location.pathname
//     .split("/")
//     .filter(Boolean);

//   // ============================================
//   // FIND SCHOOL FROM URL
//   // ============================================

//   const isSchoolRoute =
//     path[0] === "dashboard" &&
//     path[1] === "schools";

//   const schoolId = isSchoolRoute
//     ? path[2]
//     : null;

//   const currentSchool =
//     isSuperAdmin && schoolId
//       ? schools.find(
//           (school) =>
//             school.id === schoolId
//         )
//       : null;

//   // ============================================
//   // GET PAGE TITLE
//   // ============================================

//   const getPageTitle = () => {
//     // Dashboard
//     if (
//       path.length === 1 &&
//       path[0] === "dashboard"
//     ) {
//       return "Dashboard";
//     }

//     // Schools list
//     if (
//       path.length === 2 &&
//       path[0] === "dashboard" &&
//       path[1] === "schools"
//     ) {
//       return "Schools";
//     }

//     // School details
//     if (
//       path.length === 3 &&
//       isSchoolRoute
//     ) {
//       return (
//         currentSchool?.name ||
//         "School"
//       );
//     }

//     // School edit
//     if (
//       path.length === 4 &&
//       isSchoolRoute &&
//       path[3] === "edit"
//     ) {
//       return "Edit";
//     }

//     // Default behavior for other routes
//     const lastPart =
//       path[path.length - 1];

//     return lastPart
//       ? lastPart
//           .replace(/-/g, " ")
//           .replace(
//             /\b\w/g,
//             (char) =>
//               char.toUpperCase()
//           )
//       : "Dashboard";
//   };

//   const pageTitle = getPageTitle();

//   // ============================================
//   // RENDER BREADCRUMB
//   // ============================================

//   const renderBreadcrumb = () => {
//     // Dashboard
//     if (
//       path.length === 1 &&
//       path[0] === "dashboard"
//     ) {
//       return (
//         <span
//           className={
//             styles.currentPage
//           }
//         >
//           Dashboard
//         </span>
//       );
//     }

//     // Schools list
//     if (
//       path.length === 2 &&
//       path[1] === "schools"
//     ) {
//       return (
//         <span
//           className={
//             styles.currentPage
//           }
//         >
//           Schools
//         </span>
//       );
//     }

//     // School details
//     if (
//       isSchoolRoute &&
//       path.length === 3
//     ) {
//       return (
//         <>
//           <span
//             className={
//               styles.currentPage
//             }
//           >
//             Schools
//           </span>

//           <span
//             className={
//               styles.separator
//             }
//           >
//             /
//           </span>

//           <span
//             className={
//               styles.currentPage
//             }
//           >
//             {currentSchool?.name ||
//               "School"}
//           </span>
//         </>
//       );
//     }

//     // School edit
//     if (
//       isSchoolRoute &&
//       path.length === 4 &&
//       path[3] === "edit"
//     ) {
//       return (
//         <>
//           <span
//             className={
//               styles.currentPage
//             }
//           >
//             Schools
//           </span>

//           <span
//             className={
//               styles.separator
//             }
//           >
//             /
//           </span>

//           <span
//             className={
//               styles.currentPage
//             }
//           >
//             {currentSchool?.name ||
//               "School"}
//           </span>

//           <span
//             className={
//               styles.separator
//             }
//           >
//             /
//           </span>

//           <span
//             className={
//               styles.currentPage
//             }
//           >
//             Edit
//           </span>
//         </>
//       );
//     }

//     // Default breadcrumb
//     return (
//       <span
//         className={
//           styles.currentPage
//         }
//       >
//         {pageTitle}
//       </span>
//     );
//   };

//   // ============================================
//   // OPEN NOTIFICATIONS
//   // ============================================

//   const handleNotificationClick =
//     () => {
//       navigate(
//         "/dashboard/notifications"
//       );
//     };

//   return (
//     <header
//       className={styles.topbar}
//     >
//       {/* ========================================
//           MOBILE MENU
//       ======================================== */}

//       <button
//         type="button"
//         className={
//           styles.menuButton
//         }
//         onClick={onMenuOpen}
//         aria-label="Open navigation"
//       >
//         <MdMenu />
//       </button>

//       {/* ========================================
//           PAGE CONTEXT
//       ======================================== */}

//       <div
//         className={
//           styles.pageContext
//         }
//       >
//         <span
//           className={
//             styles.breadcrumbHome
//           }
//         >
//           Dashboard
//         </span>

//         <span
//           className={
//             styles.separator
//           }
//         >
//           /
//         </span>

//         {renderBreadcrumb()}
//       </div>

//       {/* ========================================
//           ACTIONS
//       ======================================== */}

//       <div
//         className={styles.actions}
//       >
//         <button
//           className={
//             styles.notificationButton
//           }
//           type="button"
//           aria-label="Notifications"
//           onClick={
//             handleNotificationClick
//           }
//         >
//           <MdNotifications />

//           {unreadCount > 0 && (
//             <span
//               className={
//                 styles.notificationBadge
//               }
//             >
//               {unreadCount > 9
//                 ? "9+"
//                 : unreadCount}
//             </span>
//           )}
//         </button>

//         <ProfileDropdown />
//       </div>
//     </header>

//   );
// }

// export default Topbar;