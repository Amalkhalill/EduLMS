
import { useState, useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useDashboardLock } from "../features/assessments/hooks/useAssessmentQueries";
import Sidebar from "../features/dashboard/components/sidebar/Sidebar";
import Topbar from "../features/dashboard/components/topbar/Topbar";

import { useAuth } from "../features/auth/context/AuthContext";


import { schoolAdminMenu } from "../features/dashboard/config/schoolAdminConfig";
import { superAdminMenu } from "../features/dashboard/config/superAdminConfig";
import { teacherMenu } from "../features/dashboard/config/teacherConfig";
import { studentMenu } from "../features/dashboard/config/studentConfig";

import { getMyBranding } from "../api/brandingApi";
import styles from "./MainLayout.module.css";

// Branding aur theme alag cheezein hain.
// Yahan sirf colors hain. Light/Dark user ki apni preference se aata hai.
const DEFAULT_BRANDING = {
  primaryColor: "#2563EB",
  secondaryColor: "#0F172A",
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

  // School users receive their own school's branding.
  // Super Admin keeps the platform's default dashboard colors for now.
  const { data: brandingResponse,
    isPending: brandingLoading,
    isError: brandingError } = useQuery({
      queryKey: ["branding", "current-school"],
      queryFn: getMyBranding,
      enabled: Boolean(user),
      staleTime: 5 * 60 * 1000,
      retry: 1,
    });

  // brandingApi returns the API response body:
  // { success: true, data: { primaryColor, ... } }
  const branding =
    brandingResponse?.data ?? DEFAULT_BRANDING;

  const primaryColor =
    branding.primaryColor || DEFAULT_BRANDING.primaryColor;

  const secondaryColor =
    branding.secondaryColor || DEFAULT_BRANDING.secondaryColor;

  // Theme har user ki apni preference hai (users table se),
  // school ya platform branding se nahi.
  const isDark = user?.themePreference === "dark";

  const themeStyle = {
    "--primary-color": primaryColor,
    "--primary-hover": primaryColor,
    "--primary-light": isDark ? "#26364D" : "#EFF6FF",
    "--primary-soft": isDark ? "#334155" : "#DBEAFE",

    "--secondary-color": secondaryColor,

    "--background": isDark ? "#0B1220" : "#F4F7FC",
    "--surface": isDark ? "#172033" : "#FFFFFF",
    "--white": "#FFFFFF",

    "--text-dark": isDark ? "#F1F5F9" : "#172033",
    "--text-primary": isDark ? "#E2E8F0" : "#1E293B",
    "--text-secondary": isDark ? "#CBD5E1" : "#64748B",
    "--text-muted": isDark ? "#94A3B8" : "#94A3B8",

    "--border-color": isDark ? "#334155" : "#E2E8F0",

    "--sidebar-bg": secondaryColor,
    "--sidebar-bg-light": secondaryColor,
    "--sidebar-text": "#CBD5E1",
    "--sidebar-text-muted": "#94A3B8",
    "--sidebar-active": primaryColor,
    "--sidebar-hover": isDark
      ? "rgba(255,255,255,0.08)"
      : "rgba(59,130,246,0.12)",
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading...
      </div>
    );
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
        onToggleCollapse={() =>
          setSidebarCollapsed((prev) => !prev)
        }
      />

      <div
        className={`${styles.dashboardMain} ${sidebarCollapsed ? styles.mainExpanded : ""
          }`}
      >
        <Topbar
          onMenuOpen={() => setSidebarOpen(true)}
        />

        <main className={styles.dashboardContent}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
// import { useState } from "react";
// import { Outlet } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";

// import Sidebar from "../features/dashboard/components/sidebar/Sidebar";
// import Topbar from "../features/dashboard/components/topbar/Topbar";

// import { useAuth } from "../features/auth/context/AuthContext";

// import { schoolAdminMenu } from "../features/dashboard/config/schoolAdminConfig";
// import { superAdminMenu } from "../features/dashboard/config/superAdminConfig";
// import { teacherMenu } from "../features/dashboard/config/teacherConfig";
// import { studentMenu } from "../features/dashboard/config/studentConfig";

// import { getMyBranding } from "../api/brandingApi";
// import styles from "./MainLayout.module.css";

// const DEFAULT_BRANDING = {
//   primaryColor: "#2563EB",
//   secondaryColor: "#0F172A",
//   themeMode: "light",
// };

// function MainLayout() {
//   const { user, loading } = useAuth();

//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

//   // School users receive their own school's branding.
//   // Super Admin keeps the platform's default dashboard theme.
//   const { data: brandingResponse,
//      isPending: brandingLoading,
//    isError: brandingError} = useQuery({
//     queryKey: ["branding", "current-school"],
//     queryFn: getMyBranding,
//     enabled: Boolean(user && user.role !== "super_admin"),
//     staleTime: 5 * 60 * 1000,
//     retry: 1,
//   });

//   // brandingApi returns the API response body:
//   // { success: true, data: { primaryColor, ... } }
//   const branding =
//     brandingResponse?.data ?? DEFAULT_BRANDING;

//   const primaryColor =
//     branding.primaryColor || DEFAULT_BRANDING.primaryColor;

//   const secondaryColor =
//     branding.secondaryColor || DEFAULT_BRANDING.secondaryColor;

//   const isDark = branding.themeMode === "dark";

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
//   if (
//   user.role !== "super_admin" &&
//   brandingLoading
// ) {
//   return <div className={styles.loading}>Loading dashboard...</div>;
// }

//   if (!user) {
//     return null;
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
//         className={`${styles.dashboardMain} ${
//           sidebarCollapsed ? styles.mainExpanded : ""
//         }`}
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
