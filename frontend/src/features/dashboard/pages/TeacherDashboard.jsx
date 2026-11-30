import { useNavigate } from "react-router-dom";

import DashboardHeader from "../components/header/DashboardHeader";
import StatsGrid from "../components/stats/StatsGrid";
import DashboardPanel from "../components/panel/DashboardPanel";
import panel from "../components/panel/DashboardPanel.module.css";
import Loader from "../../../components/common/Loader";

import { teacherHeader } from "../config/teacherConfig";
import useDashboard from "../hooks/useDashboard";

function TeacherDashboard() {
  const navigate = useNavigate();
  const { dashboard, loading, error } = useDashboard();

  if (loading) return <Loader />;
  if (error) return <div>{error}</div>;
  if (!dashboard) return <div>No dashboard data available.</div>;

  const { stats, classes } = dashboard;

  const cards = [
    { id: "classes", title: "My Classes", value: stats.totalClasses, icon: "classes" },
    { id: "students", title: "My Students", value: stats.totalStudents, icon: "students" },
    { id: "subjects", title: "Subjects I Teach", value: stats.totalSubjects, icon: "courses" },
    { id: "grading", title: "Waiting for Grading", value: stats.pendingGrading, icon: "assignments" },
    { id: "active", title: "Active Assessments", value: stats.activeAssessments, icon: "grades" },
    { id: "attendance", title: "Attendance Today", comingSoon: true, icon: "attendance" },
  ];

  return (
    <>
      <DashboardHeader title={teacherHeader.title} subtitle={teacherHeader.subtitle} />

      <StatsGrid stats={cards} />

      <DashboardPanel
        title="My classes"
        subtitle="Classes where you are the class teacher or teach a subject."
        isEmpty={classes.length === 0}
        emptyText="You are not assigned to any class yet. Your school admin can assign you as a class teacher or subject teacher."
      >
        <ul className={panel.list}>
          {classes.map((item) => (
            <li key={item.id} className={panel.item}>
              <div>
                <div className={panel.itemTitle}>
                  {item.name} ({item.code})
                  {item.isClassTeacher && <span className={panel.tag}>Class Teacher</span>}
                  {item.teachesSubject && <span className={panel.tag}>Subject Teacher</span>}
                </div>
              </div>

              <button
                type="button"
                className={panel.action}
                onClick={() => navigate(`/dashboard/users?classId=${item.id}`)}
              >
                View students
              </button>
            </li>
          ))}
        </ul>
      </DashboardPanel>

      {stats.pendingGrading > 0 && (
        <DashboardPanel title="Needs your attention">
          <div className={panel.actions}>
            <button
              type="button"
              className={panel.action}
              onClick={() => navigate("/dashboard/assessments")}
            >
              {stats.pendingGrading} submission(s) waiting for grading, open assessments
            </button>
          </div>
        </DashboardPanel>
      )}
    </>
  );
}

export default TeacherDashboard;