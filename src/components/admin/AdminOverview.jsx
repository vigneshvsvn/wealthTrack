import { useEffect, useMemo, useState } from "react";
import {
  FiActivity,
  FiShield,
  FiUserCheck,
  FiUserX,
  FiUsers,
} from "react-icons/fi";

import { getUsers } from "../../features/auth/authService";

const AdminOverview = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await getUsers();
        setApiConnected(true);

        setUsers(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (error) {
        setApiConnected(false);
        console.error(
          "Unable to load admin overview:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const stats = useMemo(() => {
    const total =
      users.length;

    const active =
      users.filter(
        (item) =>
          item.status === "ACTIVE"
      ).length;

    const inactive =
      users.filter(
        (item) =>
          item.status !== "ACTIVE"
      ).length;

    const admins =
      users.filter(
        (item) =>
          item.role === "ADMIN"
      ).length;

    return {
      total,
      active,
      inactive,
      admins,
    };
  }, [users]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-500">
        Loading overview...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* STATISTICS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Users"
          value={stats.total}
          icon={<FiUsers />}
          iconClass="bg-slate-800 text-slate-300"
        />

        <StatCard
          title="Active Users"
          value={stats.active}
          icon={<FiUserCheck />}
          iconClass="bg-emerald-950/60 text-emerald-400"
          valueClass="text-emerald-400"
        />

        <StatCard
          title="Inactive Users"
          value={stats.inactive}
          icon={<FiUserX />}
          iconClass="bg-red-950/50 text-red-400"
          valueClass="text-red-400"
        />

        <StatCard
          title="Administrators"
          value={stats.admins}
          icon={<FiShield />}
          iconClass="bg-violet-950/60 text-violet-400"
          valueClass="text-violet-400"
        />

      </div>

      {/* PLATFORM STATUS */}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
            <FiActivity />
          </div>

          <div>

            <h2 className="font-semibold text-white">
              Platform Status
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              WealthTrack administration overview.
            </p>

          </div>

        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">

          <StatusItem
            label="Authentication"
            value="Operational"
          />

          <StatusItem
            label="User Management"
            value="Operational"
          />

          <StatusItem
            label="WealthTrack API"
            value={apiConnected ? "Connected" : "Unavailable"}
          />

        </div>

      </section>

    </div>
  );
};

const StatCard = ({
  title,
  value,
  icon,
  iconClass,
  valueClass = "text-white",
}) => (
  <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

    <div className="flex items-start justify-between">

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

const StatusItem = ({
  label,
  value,
}) => (
  <div className="rounded-xl bg-slate-950/50 p-4">

    <p className="text-xs text-slate-500">
      {label}
    </p>

    <p className="mt-2 text-sm font-semibold text-emerald-400">
      {value}
    </p>

  </div>
);

export default AdminOverview;