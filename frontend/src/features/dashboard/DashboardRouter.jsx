
import { useAuth } from "./../auth/context/AuthContext";

import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import SchoolAdminDashboard from "./pages/SchoolAdminDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import Loader from "../../components/common/Loader";

function DashboardRouter() {
  const {
    user,
    loading,
  } = useAuth();

  if (loading) {
    return <Loader/>
  }

  switch (user?.role) {
    case "super_admin":
      return <SuperAdminDashboard />;

    case "admin":
      return <SchoolAdminDashboard />;

    case "teacher":
      return <TeacherDashboard />;

    case "student":
      return <StudentDashboard />;

    default:
      return <h1>Unauthorized</h1>;
  }
}

export default DashboardRouter;

