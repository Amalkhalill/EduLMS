import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { useAuth } from "../features/auth/context/AuthContext";
import Loader from "../components/common/Loader";

function RoleGuard({ allowedRoles }) {
  const {
    user,
    loading,
  } = useAuth();

  // =====================================================
  // WAIT FOR AUTH RESTORATION
  // =====================================================

  if (loading) {
    return <Loader/>
  }

  // =====================================================
  // NOT AUTHENTICATED
  // =====================================================

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // =====================================================
  // ROLE NOT ALLOWED
  // =====================================================

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  return <Outlet />;
}

export default RoleGuard;