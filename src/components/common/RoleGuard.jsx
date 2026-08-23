import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const RoleGuard = ({ allowedRoles = [] }) => {
  const location = useLocation();

  const {
    user,
    isAuthenticated,
  } = useSelector((state) => state.auth);

  /* ============================================================
     NOT LOGGED IN
  ============================================================ */

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  /* ============================================================
     ROLE CHECK
  ============================================================ */

  const userRole = user.role;

  const hasPermission =
    allowedRoles.length === 0 ||
    allowedRoles.includes(userRole);

  /* ============================================================
     UNAUTHORIZED
  ============================================================ */

  if (!hasPermission) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  /* ============================================================
     AUTHORIZED
  ============================================================ */

  return <Outlet />;
};

export default RoleGuard;