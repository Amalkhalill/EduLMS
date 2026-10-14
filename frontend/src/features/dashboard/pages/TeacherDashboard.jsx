import DashboardHeader from "../components/header/DashboardHeader";
import StatsGrid from "../components/stats/StatsGrid";
import {
  teacherHeader,
  teacherStats,
} from "../config/teacherConfig";

function TeacherDashboard() {
  return (
    <>
      <DashboardHeader
        title={teacherHeader.title}
        subtitle={teacherHeader.subtitle}
       
      />

      <StatsGrid stats={teacherStats} />
    </>
  );
}

export default TeacherDashboard;