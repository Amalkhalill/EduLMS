import { useNavigate } from "react-router-dom";

import DashboardHeader from "../components/header/DashboardHeader";
import StatsGrid from "../components/stats/StatsGrid";
import DashboardPanel from "../components/panel/DashboardPanel";
import panel from "../components/panel/DashboardPanel.module.css";
import Loader from "../../../components/common/Loader";

import { schoolAdminHeader } from "../config/schoolAdminConfig";
import useDashboard from "../hooks/useDashboard";

function SchoolAdminDashboard() {
  const navigate = useNavigate();
  const { dashboard, loading, error } = useDashboard();

  if (loading) return <Loader />;
  if (error) return <div>{error}</div>;
  if (!dashboard) return <div>No dashboard data available.</div>;

  const { stats } = dashboard;

  const cards = [
    { id: "teachers", title: "Total Teachers", value: stats.totalTeachers, icon: "teachers" },
    { id: "students", title: "Total Students", value: stats.totalStudents, icon: "students" },
    { id: "classes", title: "Active Classes", value: stats.activeClasses, icon: "classes" },
    { id: "subjects", title: "Active Subjects", value: stats.totalSubjects, icon: "courses" },
    { id: "attendance", title: "Attendance Today", comingSoon: true, icon: "attendance" },
    { id: "fees", title: "Fee Collection", comingSoon: true, icon: "fees" },
  ];

  return (
    <>
      <DashboardHeader title={schoolAdminHeader.title} subtitle={schoolAdminHeader.subtitle} />

      <StatsGrid stats={cards} />

      {stats.classesWithoutClassTeacher > 0 && (
        <DashboardPanel title="Needs your attention">
          <div className={panel.actions}>
            <button type="button" className={panel.action} onClick={() => navigate("/dashboard/classes")}>
              {stats.classesWithoutClassTeacher} active class(es) have no class teacher
            </button>
          </div>
        </DashboardPanel>
      )}

      <DashboardPanel title="Quick actions">
        <div className={panel.actions}>
          <button type="button" className={panel.action} onClick={() => navigate("/users/add")}>
            Add teacher / student
          </button>
          <button type="button" className={panel.action} onClick={() => navigate("/dashboard/classes/create")}>
            Add class
          </button>
          <button type="button" className={panel.action} onClick={() => navigate("/dashboard/subjects/create")}>
            Add subject
          </button>
          <button type="button" className={panel.action} onClick={() => navigate("/dashboard/class-subjects")}>
            Class subjects & gradebooks
          </button>
        </div>
      </DashboardPanel>
    </>
  );
}

export default SchoolAdminDashboard;