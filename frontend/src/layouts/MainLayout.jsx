
import { useState, useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useDashboardLock } from "../features/assessments/hooks/useAssessmentQueries";
import useMyBranding from "../features/dashboard/hooks/useMyBranding";
import Sidebar from "../features/dashboard/components/sidebar/Sidebar";
import Topbar from "../features/dashboard/components/topbar/Topbar";

import { useAuth } from "../features/auth/context/AuthContext";

import { schoolAdminMenu } from "../features/dashboard/config/schoolAdminConfig";
import { superAdminMenu } from "../features/dashboard/config/superAdminConfig";
import { teacherMenu } from "../features/dashboard/config/teacherConfig";
import { studentMenu } from "../features/dashboard/config/studentConfig";

import { getContrastColor } from "../utils/color";
import styles from "./MainLayout.module.css";

// Branding aur theme alag cheezein hain.
// Yahan sirf colors hain. Light/Dark user ki apni preference se aata hai.
const DEFAULT_BRANDING = {
  primaryColor: "#2563EB",
  secondaryColor: "#0F172A",
};

// Status colors for BOTH themes. CSS files use these instead of hardcoded hex.
const statusTokens = (isDark) =>
  isDark
    ? {
        "--success-bg": "#12352B",
        "--success-text": "#86EFAC",
        "--success-border": "#166534",
        "--warning-bg": "#3B2C12",
        "--warning-text": "#FCD34D",
        "--warning-border": "#78350F",
        "--danger-bg": "#421F28",
        "--danger-text": "#FCA5A5",
        "--danger-border": "#7F1D1D",
        "--info-bg": "#0F1D3A",
        "--info-text": "#BFDBFE",
        "--info-border": "#1E3A8A",
        "--neutral-bg": "#273449",
        "--neutral-text": "#CBD5E1",
      }
    : {
        "--success-bg": "#ECFDF5",
        "--success-text": "#15803D",
        "--success-border": "#86EFAC",
        "--warning-bg": "#FFFBEB",
        "--warning-text": "#92400E",
        "--warning-border": "#FDE68A",
        "--danger-bg": "#FEF2F2",
        "--danger-text": "#B91C1C",
        "--danger-border": "#FECACA",
        "--info-bg": "#EFF6FF",
        "--info-text": "#1E40AF",
        "--info-border": "#BFDBFE",
        "--neutral-bg": "#F1F5F9",
        "--neutral-text": "#475569",
      };

function MainLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const isStudent = user?.role === "student";
  const lockQuery = useDashboardLock(isStudent);
  const lock = lockQuery.data?.data;
  const refetchLock = lockQuery.refetch;

  // Ask the server again on every page change
  useEffect(() => {
    if (isStudent) refetchLock();
  }, [location.pathname, isStudent, refetchLock]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const {
    data: brandingResponse,
    isPending: brandingLoading,
  } = useMyBranding(Boolean(user));

  // brandingApi returns the API response body: { success, data: {...} }
  const branding = brandingResponse?.data ?? DEFAULT_BRANDING;

  const primaryColor = branding.primaryColor || DEFAULT_BRANDING.primaryColor;
  const secondaryColor =
    branding.secondaryColor || DEFAULT_BRANDING.secondaryColor;

  // Browser tab title and favicon follow the school / platform branding
  useEffect(() => {
    const name = branding.platformName || branding.schoolName;
    const previousTitle = document.title;
    let link = document.querySelector("link[rel~='icon']");
    const previousHref = link ? link.getAttribute("href") : null;

    if (name) document.title = `${name} | Dashboard`;

    if (branding.faviconUrl && /^https?:\/\//i.test(branding.faviconUrl)) {
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }

      link.href = branding.faviconUrl;
    }

    return () => {
      document.title = previousTitle;

      if (link && previousHref) link.setAttribute("href", previousHref);
    };
  }, [branding.platformName, branding.schoolName, branding.faviconUrl]);

  // Theme har user ki apni preference hai (users table se).
  const isDark = user?.themePreference === "dark";

  // Readable text on top of the school's own colors
  const primaryContrast = getContrastColor(primaryColor);
  const sidebarContrast = getContrastColor(secondaryColor);
  const sidebarIsDark = sidebarContrast === "#FFFFFF";

  const themeStyle = {
    colorScheme: isDark ? "dark" : "light",

    "--primary-color": primaryColor,
    "--primary-hover": primaryColor,
    "--primary-contrast": primaryContrast,
    "--primary-light": isDark ? "#26364D" : "#EFF6FF",
    "--primary-soft": isDark ? "#334155" : "#DBEAFE",

    "--secondary-color": secondaryColor,

    "--background": isDark ? "#0B1220" : "#F4F7FC",
    "--surface": isDark ? "#172033" : "#FFFFFF",
    "--white": "#FFFFFF",

    "--text-dark": isDark ? "#F1F5F9" : "#172033",
    "--text-primary": isDark ? "#E2E8F0" : "#1E293B",
    "--text-secondary": isDark ? "#CBD5E1" : "#64748B",
    "--text-muted": "#94A3B8",

    "--border-color": isDark ? "#334155" : "#E2E8F0",

    "--sidebar-bg": secondaryColor,
    "--sidebar-bg-light": secondaryColor,
    "--sidebar-contrast": sidebarContrast,
    "--sidebar-text": sidebarIsDark ? "#CBD5E1" : "#1E293B",
    "--sidebar-text-muted": sidebarIsDark ? "#94A3B8" : "#475569",
    "--sidebar-active": primaryColor,
    "--sidebar-hover": sidebarIsDark
      ? "rgba(255,255,255,0.08)"
      : "rgba(15,23,42,0.08)",
    "--sidebar-border": sidebarIsDark
      ? "rgba(255,255,255,0.08)"
      : "rgba(15,23,42,0.12)",

    // dashboard.css defines --transition as "all 0.3s ease", but components
    // use it as "<property> var(--transition)", so it is fixed inside the layout.
    "--transition": "0.2s ease",
    "--transition-slow": "0.25s ease",

    ...statusTokens(isDark),
  };

  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  // Logout ke dauran user null hota hai: pehle ye check,
  // phir user.role istemal hota hai.
  if (!user) {
    return null;
  }

  if (brandingLoading) {
    return <div className={styles.loading}>Loading dashboard...</div>;
  }

  let menu = [];
  let role = "";

  switch (user.role) {
    case "super_admin":
      menu = superAdminMenu;
      role = "Super Admin";
      break;

    case "admin":
      menu = schoolAdminMenu;
      role = "School Admin";
      break;

    case "teacher":
      menu = teacherMenu;
      role = "Teacher";
      break;

    case "student":
      menu = studentMenu;
      role = "Student";
      break;

    default:
      menu = [];
      role = "";
  }

  if (isStudent && lockQuery.isPending) {
    return <div className={styles.loading}>Loading dashboard...</div>;
  }

  const attemptPath = lock?.locked
    ? `/dashboard/assessments/${lock.assessmentId}/attempt`
    : null;

  // Locked: the only page allowed is the active attempt
  if (attemptPath && location.pathname !== attemptPath) {
    return <Navigate to={attemptPath} replace />;
  }

  if (attemptPath) {
    return (
      <div
        className={styles.lockedLayout}
        style={themeStyle}
        data-theme={isDark ? "dark" : "light"}
      >
        <main className={styles.dashboardContent}>
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div
      className={styles.dashboardLayout}
      style={themeStyle}
      data-theme={isDark ? "dark" : "light"}
    >
      <Sidebar
        menu={menu}
        role={role}
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div
        className={`${styles.dashboardMain} ${
          sidebarCollapsed ? styles.mainExpanded : ""
        }`}
      >
        <Topbar onMenuOpen={() => setSidebarOpen(true)} />

        <main className={styles.dashboardContent}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;




// import { useState, useEffect } from "react";
// import { Navigate, Outlet, useLocation } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import { useDashboardLock } from "../features/assessments/hooks/useAssessmentQueries";
// import Sidebar from "../features/dashboard/components/sidebar/Sidebar";
// import Topbar from "../features/dashboard/components/topbar/Topbar";

// import { useAuth } from "../features/auth/context/AuthContext";


// import { schoolAdminMenu } from "../features/dashboard/config/schoolAdminConfig";
// import { superAdminMenu } from "../features/dashboard/config/superAdminConfig";
// import { teacherMenu } from "../features/dashboard/config/teacherConfig";
// import { studentMenu } from "../features/dashboard/config/studentConfig";

// import { getMyBranding } from "../api/brandingApi";
// import styles from "./MainLayout.module.css";

// // Branding aur theme alag cheezein hain.
// // Yahan sirf colors hain. Light/Dark user ki apni preference se aata hai.
// const DEFAULT_BRANDING = {
//   primaryColor: "#2563EB",
//   secondaryColor: "#0F172A",
// };

// function MainLayout() {
//   const { user, loading } = useAuth();
//   const location = useLocation();
//   const isStudent = user?.role === "student";
//   const lockQuery = useDashboardLock(isStudent);
//   const lock = lockQuery.data?.data;
//   const refetchLock = lockQuery.refetch;

//   // Ask the server again on every page change
//   useEffect(() => {
//     if (isStudent) refetchLock();
//   }, [location.pathname, isStudent, refetchLock]);


//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

//   // School users receive their own school's branding.
//   // Super Admin keeps the platform's default dashboard colors for now.
//   const { data: brandingResponse,
//     isPending: brandingLoading,
//     isError: brandingError } = useQuery({
//       queryKey: ["branding", "current-school"],
//       queryFn: getMyBranding,
//       enabled: Boolean(user),
//       staleTime: 5 * 60 * 1000,
//       retry: 1,
//     });

//   // brandingApi returns the API response body:
//   // { success: true, data: { primaryColor, ... } }
//   const branding =
//     brandingResponse?.data ?? DEFAULT_BRANDING;

//   const primaryColor =
//     branding.primaryColor || DEFAULT_BRANDING.primaryColor;

//   const secondaryColor =
//     branding.secondaryColor || DEFAULT_BRANDING.secondaryColor;

//   // Theme har user ki apni preference hai (users table se),
//   // school ya platform branding se nahi.
//   const isDark = user?.themePreference === "dark";

//   const themeStyle = {
//     "--primary-color": primaryColor,
//     "--primary-hover": primaryColor,
//     "--primary-light": isDark ? "#26364D" : "#EFF6FF",
//     "--primary-soft": isDark ? "#334155" : "#DBEAFE",

//     "--secondary-color": secondaryColor,

//     "--background": isDark ? "#0B1220" : "#F4F7FC",
//     "--surface": isDark ? "#172033" : "#FFFFFF",
//     "--white": "#FFFFFF",

//     "--text-dark": isDark ? "#F1F5F9" : "#172033",
//     "--text-primary": isDark ? "#E2E8F0" : "#1E293B",
//     "--text-secondary": isDark ? "#CBD5E1" : "#64748B",
//     "--text-muted": isDark ? "#94A3B8" : "#94A3B8",

//     "--border-color": isDark ? "#334155" : "#E2E8F0",

//     "--sidebar-bg": secondaryColor,
//     "--sidebar-bg-light": secondaryColor,
//     "--sidebar-text": "#CBD5E1",
//     "--sidebar-text-muted": "#94A3B8",
//     "--sidebar-active": primaryColor,
//     "--sidebar-hover": isDark
//       ? "rgba(255,255,255,0.08)"
//       : "rgba(59,130,246,0.12)",
//   };

//   if (loading) {
//     return (
//       <div className={styles.loading}>
//         Loading...
//       </div>
//     );
//   }

//   // Logout ke dauran user null hota hai: pehle ye check,
//   // phir user.role istemal hota hai.
//   if (!user) {
//     return null;
//   }

//   if (brandingLoading) {
//     return <div className={styles.loading}>Loading dashboard...</div>;
//   }

//   let menu = [];
//   let role = "";

//   switch (user.role) {
//     case "super_admin":
//       menu = superAdminMenu;
//       role = "Super Admin";
//       break;

//     case "admin":
//       menu = schoolAdminMenu;
//       role = "School Admin";
//       break;

//     case "teacher":
//       menu = teacherMenu;
//       role = "Teacher";
//       break;

//     case "student":
//       menu = studentMenu;
//       role = "Student";
//       break;

//     default:
//       menu = [];
//       role = "";
//   }
//   if (isStudent && lockQuery.isPending) {
//     return <div className={styles.loading}>Loading dashboard...</div>;
//   }

//   const attemptPath = lock?.locked
//     ? `/dashboard/assessments/${lock.assessmentId}/attempt`
//     : null;

//   // Locked: the only page allowed is the active attempt
//   if (attemptPath && location.pathname !== attemptPath) {
//     return <Navigate to={attemptPath} replace />;
//   }
  

//   if (attemptPath) {
//     return (
//       <div
//         className={styles.lockedLayout}
//         style={themeStyle}
//         data-theme={isDark ? "dark" : "light"}
//       >
//         <main className={styles.dashboardContent}>
//           <Outlet />
//         </main>
//       </div>
//     );
//   }

//   return (
//     <div
//       className={styles.dashboardLayout}
//       style={themeStyle}
//       data-theme={isDark ? "dark" : "light"}
//     >
//       <Sidebar
//         menu={menu}
//         role={role}
//         isOpen={sidebarOpen}
//         isCollapsed={sidebarCollapsed}
//         onClose={() => setSidebarOpen(false)}
//         onToggleCollapse={() =>
//           setSidebarCollapsed((prev) => !prev)
//         }
//       />

//       <div
//         className={`${styles.dashboardMain} ${sidebarCollapsed ? styles.mainExpanded : ""
//           }`}
//       >
//         <Topbar
//           onMenuOpen={() => setSidebarOpen(true)}
//         />

//         <main className={styles.dashboardContent}>
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// }

// export default MainLayout;