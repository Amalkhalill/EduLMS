import DashboardHeader from "../components/header/DashboardHeader";
import StatsGrid from "../components/stats/StatsGrid";

import {
  studentHeader,
  studentStats,
} from "../config/studentConfig";

function StudentDashboard() {
  return (
    <>
      <DashboardHeader
        title={studentHeader.title}
        subtitle={studentHeader.subtitle}
        buttonText={studentHeader.buttonText}
      />

      <StatsGrid stats={studentStats} />
    </>
  );
}

export default StudentDashboard;