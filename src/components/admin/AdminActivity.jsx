import { useEffect, useMemo, useState } from "react";
import {
  FiActivity,
  FiClock,
  FiShield,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";

import { getUsers } from "../../features/auth/authService";

/* ============================================================
   HELPERS
============================================================ */

const formatDateTime = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getUserName = (user) => {
  const fullName =
    `${user?.firstName || ""} ${
      user?.lastName || ""
    }`.trim();

  return (
    fullName ||
    user?.email ||
    user?.id ||
    "Unknown User"
  );
};

/* ============================================================
   COMPONENT
============================================================ */

const AdminActivity = () => {
  const [users, setUsers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* ==========================================================
     LOAD USERS
  ========================================================== */

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await getUsers();

        setUsers(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (err) {
        console.error(
          "Unable to load activity:",
          err
        );

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load activity."
        );
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  /* ==========================================================
     DERIVED ACTIVITY
  ========================================================== */

  const activities = useMemo(() => {
    return [...users]
      .filter(
        (user) => user.createdAt
      )
      .sort(
        (a, b) =>
          new Date(
            b.createdAt
          ) -
          new Date(
            a.createdAt
          )
      )
      .map((user) => ({
        id: `USER_CREATED_${user.id}`,
        type: "USER_CREATED",
        title: "New user registered",
        description: `${getUserName(
          user
        )} joined WealthTrack.`,
        timestamp:
          user.createdAt,
        user,
      }));
  }, [users]);

  const adminUsers = useMemo(
    () =>
      users.filter(
        (user) =>
          user.role === "ADMIN"
      ),
    [users]
  );

  const activeUsers = useMemo(
    () =>
      users.filter(
        (user) =>
          user.status === "ACTIVE"
      ),
    [users]
  );

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-500">
        Loading activity...
      </div>
    );
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="space-y-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex items-center justify-between">

        <div>

          <div className="flex items-center gap-2">

            <h2 className="text-lg font-semibold text-white">
              Activity
            </h2>

            <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] font-semibold text-slate-500">
              USER ACTIVITY
            </span>

          </div>

          <p className="mt-1 text-xs text-slate-500">
            Recent activity currently available from the existing application data.
          </p>

        </div>

        <FiActivity className="text-xl text-slate-600" />

      </div>

      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="rounded-xl border border-red-900/50 bg-red-950/20 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* ======================================================
          SUMMARY
      ====================================================== */}

      <section className="grid gap-4 sm:grid-cols-3">

        <ActivitySummaryCard
          title="Registered Users"
          value={users.length}
          icon={<FiUsersFallback />}
          iconClass="bg-slate-800 text-slate-300"
        />

        <ActivitySummaryCard
          title="Active Users"
          value={
            activeUsers.length
          }
          icon={<FiUser />}
          iconClass="bg-emerald-950/60 text-emerald-400"
          valueClass="text-emerald-400"
        />

        <ActivitySummaryCard
          title="Administrators"
          value={
            adminUsers.length
          }
          icon={<FiShield />}
          iconClass="bg-violet-950/60 text-violet-400"
          valueClass="text-violet-400"
        />

      </section>

      {/* ======================================================
          ACTIVITY TIMELINE
      ====================================================== */}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

          <div>

            <h3 className="font-semibold text-white">
              Recent User Activity
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              User registrations based on the current users resource.
            </p>

          </div>

          <FiClock className="text-slate-600" />

        </div>

        {activities.length === 0 ? (

          <div className="px-6 py-12 text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-500">
              <FiActivity />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-white">
              No activity available
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              There is no user activity data to display.
            </p>

          </div>

        ) : (

          <div className="divide-y divide-slate-800">

            {activities.map(
              (activity) => {

                const user =
                  activity.user;

                const name =
                  getUserName(
                    user
                  );

                return (
                  <div
                    key={
                      activity.id
                    }
                    className="flex gap-4 px-5 py-4"
                  >

                    {/* ICON */}

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-950/50 text-emerald-400">
                      <FiUserPlus />
                    </div>

                    {/* CONTENT */}

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-sm font-medium text-white">
                          {
                            activity.title
                          }
                        </p>

                        <p className="text-[11px] text-slate-600">
                          {formatDateTime(
                            activity.timestamp
                          )}
                        </p>

                      </div>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {
                          activity.description
                        }
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">

                        <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[10px] font-medium text-slate-400">
                          {user.id}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            user.role ===
                            "ADMIN"
                              ? "bg-violet-950/60 text-violet-400"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {
                            user.role
                          }
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            user.status ===
                            "ACTIVE"
                              ? "bg-emerald-950/60 text-emerald-400"
                              : "bg-red-950/50 text-red-400"
                          }`}
                        >
                          {
                            user.status
                          }
                        </span>

                      </div>

                    </div>

                  </div>
                );
              }
            )}

          </div>

        )}

      </section>

      {/* ======================================================
          AUDIT LOG NOTICE
      ====================================================== */}

      <section className="rounded-xl border border-amber-900/40 bg-amber-950/10 px-4 py-3">

        <div className="flex items-start gap-3">

          <FiShield className="mt-0.5 shrink-0 text-amber-400" />

          <div>

            <p className="text-xs font-semibold text-amber-300">
              Audit logging
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Admin actions such as role changes, activation, deactivation and deletion are not stored as audit events yet. This screen currently shows real user-registration activity only.
            </p>

          </div>

        </div>

      </section>

    </div>
  );
};

/* ============================================================
   SUMMARY CARD
============================================================ */

const ActivitySummaryCard = ({
  title,
  value,
  icon,
  iconClass,
  valueClass = "text-white",
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

      <div className="flex items-start justify-between gap-4">

        <div>

          <p className="text-xs text-slate-500">
            {title}
          </p>

          <p
            className={`mt-2 text-2xl font-bold ${valueClass}`}
          >
            {value}
          </p>

        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
};

/* ============================================================
   FALLBACK ICON
============================================================ */

const FiUsersFallback = () => (
  <span className="text-base">
    👥
  </span>
);

export default AdminActivity;