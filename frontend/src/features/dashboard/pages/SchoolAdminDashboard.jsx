import Announcements from "../../Announcements/pages/Announcements";
import DashboardHeader from "../components/header/DashboardHeader";
import StatsGrid from "../components/stats/StatsGrid";
import {
  schoolAdminHeader,
} from "../config/schoolAdminConfig";
import useDashboard from "../hooks/useDashboard";

function SchoolAdminDashboard() {
   const {
    dashboard,
    loading,
    error,
  } = useDashboard();

  if (loading) {
    return <div>Loading dashboard...</div>;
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




   const stats = [
  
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
    id: 3,
    title: "Attendance Today",
    value: "94%",
    growth: "-1%",
    icon: "attendance",
  },
  {
    id: 4,
    title: "Fee Collection (MTD)",
    value: "$42,500",
    growth: "+12%",
    icon: "fees",
  },
  ];


  return (
    <>
      <DashboardHeader
        title={schoolAdminHeader.title}
        subtitle={schoolAdminHeader.subtitle}
      
      />
      <StatsGrid stats={stats} />

      
    </>
  );
}

export default SchoolAdminDashboard;