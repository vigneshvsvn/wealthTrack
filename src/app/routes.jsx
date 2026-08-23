import { createBrowserRouter } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";

import Dashboard from "../pages/Dashboard";
import Transactions from "../pages/Transactions";
import Budgets from "../pages/Budgets";
import Savings from "../pages/Savings";
import Insights from "../pages/Insights";
import Analytics from "../pages/Analytics";
import Profile from "../pages/Profile";

import AdminDashboard from "../pages/AdminDashboard";

import NotFound from "../pages/NotFound";

import ProtectedRoute from "../components/common/ProtectedRoute";
import RoleGuard from "../components/common/RoleGuard";
import AppLayout from "../components/layout/AppLayout";

const router = createBrowserRouter([
  /* ============================================================
     PUBLIC ROUTES
  ============================================================ */

  {
    path: "/",
    element: <Home />,
  },

  {
    path: "/login",
    element: <Login />,
  },

  {
    path: "/signup",
    element: <Signup />,
  },

  /* ============================================================
     PROTECTED APPLICATION
  ============================================================ */

  {
    element: <ProtectedRoute />,

    children: [
      {
        element: <AppLayout />,

        children: [
          /* ======================================================
             USER PAGES
          ====================================================== */

          {
            path: "/dashboard",
            element: <Dashboard />,
          },

          {
            path: "/transactions",
            element: <Transactions />,
          },

          {
            path: "/budgets",
            element: <Budgets />,
          },

          {
            path: "/savings",
            element: <Savings />,
          },

          {
            path: "/insights",
            element: <Insights />,
          },

          {
            path: "/analytics",
            element: <Analytics />,
          },

          {
            path: "/profile",
            element: <Profile />,
          },

          /* ======================================================
             ADMIN AREA

             Still inside ProtectedRoute, then additionally
             protected by RoleGuard.
          ====================================================== */

          {
            element: (
              <RoleGuard
                allowedRoles={["ADMIN"]}
              />
            ),

            children: [
              {
                path: "/admin",
                element: <AdminDashboard />,
              },
            ],
          },
        ],
      },
    ],
  },

  /* ============================================================
     FALLBACK
  ============================================================ */

  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;