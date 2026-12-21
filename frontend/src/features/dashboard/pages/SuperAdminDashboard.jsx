import DashboardHeader from "../components/header/DashboardHeader";
import StatsGrid from "../components/stats/StatsGrid";
import DashboardBody from "../components/body/DashboardBody";

import { superAdminHeader } from "../config/superAdminConfig";


import useDashboard from "../hooks/useDashboard";
import Loader from "../../../components/common/Loader";

function SuperAdminDashboard() {
  const {
    dashboard,
    loading,
    error,
  } = useDashboard();

  // ================================
  // LOADING
  // ================================

  if (loading) {
    return <Loader/>
    // return <div>Loading dashboard...</div>
  }

  // ================================
  // ERROR
  // ================================

  if (error) {
    return <div>{error}</div>;
  }

  // ================================
  // NO DATA
  // ================================

  if (!dashboard) {
    return <div>No dashboard data available.</div>;
  }

  // ================================
  // BACKEND STATS → UI STATS
  // ================================

  const stats = [
    {
      id: "total-schools",
      title: "Total Schools",
      value: dashboard.stats.totalSchools,
      icon: "school",
    },

    {
      id: "active-schools",
      title: "Active Schools",
      value: dashboard.stats.activeSchools,
      icon: "school",
    },

    {
      id: "total-teachers",
      title: "Total Teachers",
      value: dashboard.stats.totalTeachers,
      icon: "teachers",
    },

    {
      id: "total-students",
      title: "Total Students",
      value: dashboard.stats.totalStudents,
      icon: "students",
    },

    {
      id: "total-admins",
      title: "Total Admins",
      value: dashboard.stats.totalAdmins,
      icon: "users",
    },
        {
      id: "pending-schools",
      title: "Pending Schools",
      value: dashboard.stats.pendingSchools,
      icon: "school",
    },

    {
      id: "inactive-schools",
      title: "Inactive Schools",
      value: dashboard.stats.inactiveSchools,
      icon: "school",
    },
  ];

  return (
    <>
      <DashboardHeader
        title={superAdminHeader.title}
        subtitle={superAdminHeader.subtitle}
      />

      <StatsGrid stats={stats} />

      <DashboardBody />
    </>
  );
}

export default SuperAdminDashboard;


