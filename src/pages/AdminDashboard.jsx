import { useState } from "react";
import { useSelector } from "react-redux";
import {
  FiActivity,
  FiBarChart2,
  FiGrid,
  FiUsers,
} from "react-icons/fi";

import AdminOverview from "../components/admin/AdminOverview";
import AdminUserManagement from "../components/admin/AdminUserManagement";
import AdminCategoryManagement from "../components/admin/AdminCategoryManagement";
import AdminActivity from "../components/admin/AdminActivity";

const AdminDashboard = () => {
  const user = useSelector(
    (state) => state.auth?.user
  );

  const [activeTab, setActiveTab] =
    useState("overview");

  if (user?.role !== "ADMIN") {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-red-950/20 p-8 text-center">
        <h1 className="text-lg font-semibold text-white">
          Access Restricted
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          This page is available only to administrators.
        </p>
      </div>
    );
  }

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      icon: <FiGrid />,
    },
    {
      id: "users",
      label: "Users",
      icon: <FiUsers />,
    },
    {
      id: "categories",
      label: "Categories",
      icon: <FiBarChart2 />,
    },
    {
      id: "activity",
      label: "Activity",
      icon: <FiActivity />,
    },
  ];

  return (
    <div className="space-y-6 pb-10">

      <div>
        <div className="flex items-center gap-2">

          <h1 className="text-2xl font-bold text-white">
            Admin Dashboard
          </h1>

          <span className="rounded-full bg-emerald-950/60 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">
            ADMIN
          </span>

        </div>

        <p className="mt-1 text-sm text-slate-400">
          Manage and monitor the WealthTrack platform.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 p-2">

        <div className="flex min-w-max gap-1">

          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(tab.id)
              }
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}

        </div>
      </div>

      {activeTab === "overview" && (
        <AdminOverview />
      )}

      {activeTab === "users" && (
        <AdminUserManagement />
      )}

      {activeTab === "categories" && (
        <AdminCategoryManagement />
      )}

      {activeTab === "activity" && (
        <AdminActivity />
      )}

    </div>
  );
};

export default AdminDashboard;