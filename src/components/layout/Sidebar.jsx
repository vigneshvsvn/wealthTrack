import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../features/auth/authSlice";
import { logoutUser } from "../../features/auth/authService";

/* ============================================================
   NORMAL USER NAVIGATION
============================================================ */

const navigationItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: "🏠",
  },
  {
    label: "Transactions",
    path: "/transactions",
    icon: "💳",
  },
  {
    label: "Budgets",
    path: "/budgets",
    icon: "🎯",
  },
  {
    label: "Savings",
    path: "/savings",
    icon: "💰",
  },
  {
    label: "Insights",
    path: "/insights",
    icon: "✨",
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: "📊",
  },
  {
    label: "Profile",
    path: "/profile",
    icon: "👤",
  },
];

/* ============================================================
   ADMIN NAVIGATION
============================================================ */

const adminNavigationItem = {
  label: "Admin Dashboard",
  path: "/admin",
  icon: "🛡️",
};

function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  /* ==========================================================
     AUTH USER
  ========================================================== */

  const user = useSelector(
    (state) => state.auth?.user
  );

  const isAdmin =
    user?.role === "ADMIN";

  /* ==========================================================
     LOGOUT
  ========================================================== */

  const handleLogout = () => {
    logoutUser();
    dispatch(logout());

    navigate("/login", {
      replace: true,
    });
  };

  /* ==========================================================
     NAV LINK CLASS
  ========================================================== */

  const getNavLinkClass = ({
    isActive,
  }) =>
    `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-emerald-500 text-slate-950"
        : "text-slate-400 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-white">

      {/* ======================================================
          BRAND
      ====================================================== */}

      <div className="border-b border-slate-800 px-6 py-5">

        <h1 className="text-2xl font-bold text-emerald-400">
          WealthTrack
        </h1>

        <p className="mt-1 text-xs text-slate-500">
          Track. Save. Build Wealth.
        </p>

      </div>

      {/* ======================================================
          NAVIGATION
      ====================================================== */}

      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">

        {/* NORMAL NAVIGATION */}

        {navigationItems.map(
          (item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={getNavLinkClass}
            >
              <span className="text-lg">
                {item.icon}
              </span>

              <span>
                {item.label}
              </span>
            </NavLink>
          )
        )}

        {/* ==================================================
            ADMIN SECTION
        ================================================== */}

        {isAdmin && (
          <div className="pt-5">

            <div className="mb-2 px-4">

              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                Administration
              </p>

            </div>

            <NavLink
              to={
                adminNavigationItem.path
              }
              className={getNavLinkClass}
            >
              <span className="text-lg">
                {
                  adminNavigationItem.icon
                }
              </span>

              <span>
                {
                  adminNavigationItem.label
                }
              </span>
            </NavLink>

          </div>
        )}

      </nav>

      {/* ======================================================
          BOTTOM ACTIONS
      ====================================================== */}

      <div className="border-t border-slate-800 p-4">

        {/* SETTINGS */}

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
              isActive
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`
          }
        >
          <span>
            ⚙️
          </span>

          <span>
            Settings
          </span>
        </NavLink>

        {/* LOGOUT */}

        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-400 transition hover:bg-red-950/40 hover:text-red-300"
        >
          <span>
            🚪
          </span>

          <span>
            Logout
          </span>
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;