import { useNavigate } from "react-router-dom";

import DashboardHeader from "../components/header/DashboardHeader";
import StatsGrid from "../components/stats/StatsGrid";
import DashboardPanel from "../components/panel/DashboardPanel";
import panel from "../components/panel/DashboardPanel.module.css";
import Loader from "../../../components/common/Loader";

import { studentHeader } from "../config/studentConfig";
import useDashboard from "../hooks/useDashboard";

const formatDue = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "No due date";

function StudentDashboard() {
  const navigate = useNavigate();
  const { dashboard, loading, error } = useDashboard();

  if (loading) return <Loader />;
  if (error) return <div>{error}</div>;
  if (!dashboard) return <div>No dashboard data available.</div>;

  const { stats, upcomingAssessments } = dashboard;

  const cards = [
    { id: "subjects", title: "My Subjects", value: stats.enrolledSubjects, icon: "courses" },
    { id: "pending", title: "Pending Assessments", value: stats.pendingAssessments, icon: "assignments" },
    {
      id: "grade",
      title: "Average Grade",
      value: stats.averageGrade != null ? `${stats.averageGrade}%` : "—",
      icon: "grades",
    },
    { id: "attendance", title: "Attendance", comingSoon: true, icon: "attendance" },
  ];

  return (
    <>
      <DashboardHeader
        title={studentHeader.title}
        subtitle={studentHeader.subtitle}
        buttonText="My Subjects"
        onButtonClick={() => navigate("/dashboard/my-subjects")}
      />

      <StatsGrid stats={cards} />

      <DashboardPanel
        title="Upcoming assessments"
        subtitle="Open work you have not submitted yet."
        isEmpty={upcomingAssessments.length === 0}
        emptyText="Nothing is waiting for you right now."
      >
        <ul className={panel.list}>
          {upcomingAssessments.map((item) => (
            <li key={item.id} className={panel.item}>
              <div>
                <div className={panel.itemTitle}>
                  {item.title}
                  <span className={panel.tag}>{item.type}</span>
                  {item.windowState === "late" && <span className={panel.tag}>Late</span>}
                  {item.inProgress && <span className={panel.tag}>In progress</span>}
                </div>

                <div className={panel.itemMeta}>
                  {item.subject ? `${item.subject} · ` : ""}Due {formatDue(item.dueAt)}
                </div>
              </div>

              <button
                type="button"
                className={panel.action}
                onClick={() => navigate(`/dashboard/assessments/${item.id}`)}
              >
                Open
              </button>
            </li>
          ))}
        </ul>
      </DashboardPanel>

      <DashboardPanel title="Quick links">
        <div className={panel.actions}>
          <button type="button" className={panel.action} onClick={() => navigate("/dashboard/my-grades")}>
            My Grades
          </button>
          <button type="button" className={panel.action} onClick={() => navigate("/dashboard/assessments/my-results")}>
            My Results
          </button>
          <button type="button" className={panel.action} onClick={() => navigate("/dashboard/classes")}>
            My Class
          </button>
        </div>
      </DashboardPanel>
    </>
  );
}

export default StudentDashboard;