import { useSelector } from "react-redux";

function Header() {
  const user = useSelector(
    (state) => state.auth?.user
  );

  /* ============================================================
     USER NAME
  ============================================================ */

  const firstName =
    user?.firstName || "";

  const lastName =
    user?.lastName || "";

  const userName =
    `${firstName} ${lastName}`.trim() ||
    user?.name ||
    user?.username ||
    "User";

  /* ============================================================
     ROLE
  ============================================================ */

  const userRole =
    user?.role || "USER";

  const displayRole =
    userRole === "ADMIN"
      ? "Administrator"
      : "User";

  /* ============================================================
     AVATAR
  ============================================================ */

  const avatarLetter =
    firstName?.charAt(0)?.toUpperCase() ||
    userName
      ?.charAt(0)
      ?.toUpperCase() ||
    "U";

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-6 text-white">

      {/* ======================================================
          WELCOME
      ====================================================== */}

      <div>

        <p className="text-sm text-slate-400">
          Welcome back,
        </p>

        <h2 className="text-lg font-semibold text-white">
          {userName}
        </h2>

      </div>

      {/* ======================================================
          RIGHT SECTION
      ====================================================== */}

      <div className="flex items-center gap-4">

        {/* ====================================================
            NOTIFICATION
        ==================================================== */}

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          🔔

          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-emerald-400" />
        </button>

        {/* ====================================================
            USER
        ==================================================== */}

        <div className="flex items-center gap-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 font-semibold text-slate-950">
            {avatarLetter}
          </div>

          <div className="hidden sm:block">

            <p className="text-sm font-medium text-white">
              {userName}
            </p>

            <p
              className={`text-xs ${
                userRole === "ADMIN"
                  ? "text-emerald-400"
                  : "text-slate-500"
              }`}
            >
              {displayRole}
            </p>

          </div>

        </div>

      </div>

    </header>
  );
}

export default Header;