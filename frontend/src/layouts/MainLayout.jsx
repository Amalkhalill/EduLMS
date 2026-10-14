import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../features/dashboard/components/sidebar/Sidebar";
import Topbar from "../features/dashboard/components/topbar/Topbar";

import { useAuth } from "../features/auth/context/AuthContext";

import {
  schoolAdminMenu,
} from "../features/dashboard/config/schoolAdminConfig";

import {
  superAdminMenu,
} from "../features/dashboard/config/superAdminConfig";

import { teacherMenu } from "../features/dashboard/config/teacherConfig";
import { studentMenu } from "../features/dashboard/config/studentConfig";

import styles from "./MainLayout.module.css";

function MainLayout() {

  const { user, loading } = useAuth();

  // Mobile / tablet sidebar drawer state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Desktop sidebar collapse state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);


  if (loading) {
    return (
      <div className={styles.loading}>
        Loading...
      </div>
    );
  }


  if (!user) {
    return null;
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


  return (
    <div className={styles.dashboardLayout}>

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
        className={`${styles.dashboardMain} ${
          sidebarCollapsed ? styles.mainExpanded : ""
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