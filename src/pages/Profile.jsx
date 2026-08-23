import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import {
  FiUser,
  FiMail,
  FiShield,
  FiDollarSign,
  FiCalendar,
  FiHome,
  FiSave,
  FiInfo,
  FiCreditCard,
} from "react-icons/fi";

const Profile = () => {
  /* ============================================================
     USER
  ============================================================ */

  const user = useSelector(
    (state) => state.auth?.user
  );

  const firstName =
    user?.firstName || "";

  const lastName =
    user?.lastName || "";

  const fullName =
    `${firstName} ${lastName}`.trim() ||
    user?.name ||
    user?.username ||
    "User";

  const email =
    user?.email ||
    "Not available";

  const userId =
    user?.id ||
    user?.userId ||
    "Not available";

  const role =
    user?.role ||
    "USER";

  const status =
    user?.status ||
    "ACTIVE";

  /* ============================================================
     PREFERENCES
  ============================================================ */

  const [currency, setCurrency] =
    useState(
      user?.currency || "INR"
    );

  const [defaultPeriod, setDefaultPeriod] =
    useState("monthly");

  const [startPage, setStartPage] =
    useState("dashboard");

  const [saved, setSaved] =
    useState(false);

  /* ============================================================
     LOAD SAVED PREFERENCES
  ============================================================ */

  useEffect(() => {
    try {
      const stored =
        localStorage.getItem(
          "wealthtrack_preferences"
        );

      if (!stored) return;

      const preferences =
        JSON.parse(stored);

      if (preferences.currency) {
        setCurrency(
          preferences.currency
        );
      }

      if (preferences.defaultPeriod) {
        setDefaultPeriod(
          preferences.defaultPeriod
        );
      }

      if (preferences.startPage) {
        setStartPage(
          preferences.startPage
        );
      }
    } catch (error) {
      console.error(
        "Unable to load preferences:",
        error
      );
    }
  }, []);

  /* ============================================================
     SAVE PREFERENCES
  ============================================================ */

  const handleSavePreferences = () => {
    try {
      localStorage.setItem(
        "wealthtrack_preferences",
        JSON.stringify({
          currency,
          defaultPeriod,
          startPage,
        })
      );

      setSaved(true);

      setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error(
        "Unable to save preferences:",
        error
      );
    }
  };

  /* ============================================================
     UI
  ============================================================ */

  return (
    <div className="space-y-6 pb-10">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div>
        <h1 className="text-2xl font-bold text-white">
          Profile & Settings
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Manage your account and WealthTrack preferences.
        </p>
      </div>

      {/* ======================================================
          ACCOUNT INFORMATION
      ====================================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="border-b border-slate-800 px-5 py-4">

          <h2 className="font-semibold text-white">
            Account Information
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Your current WealthTrack account details.
          </p>

        </div>

        <div className="grid gap-4 p-5 md:grid-cols-2">

          <InfoCard
            icon={<FiUser />}
            label="Name"
            value={fullName}
          />

          <InfoCard
            icon={<FiMail />}
            label="Email"
            value={email}
          />

          <InfoCard
            icon={<FiShield />}
            label="User ID"
            value={userId}
          />

          <InfoCard
            icon={<FiShield />}
            label="Role"
            value={role}
          />

          <InfoCard
            icon={<FiCreditCard />}
            label="Currency"
            value={getCurrencyLabel(
              currency
            )}
          />

          <InfoCard
            icon={<FiShield />}
            label="Account Status"
            value={status}
            valueClass={
              status === "ACTIVE"
                ? "text-emerald-400"
                : "text-red-400"
            }
          />

        </div>
      </section>

      {/* ======================================================
          FINANCIAL PREFERENCES
      ====================================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="border-b border-slate-800 px-5 py-4">

          <h2 className="font-semibold text-white">
            Financial Preferences
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Customize how WealthTrack displays your financial information.
          </p>

        </div>

        <div className="space-y-4 p-5">

          {/* ==================================================
              CURRENCY
          ================================================== */}

          <PreferenceRow
            icon={<FiDollarSign />}
            title="Currency"
            description="Currency used throughout your financial screens."
          >
            <select
              value={currency}
              onChange={(event) =>
                setCurrency(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 sm:w-60"
            >
              <option value="INR">
                Indian Rupee (₹)
              </option>

              <option value="USD">
                US Dollar ($)
              </option>

              <option value="EUR">
                Euro (€)
              </option>

              <option value="GBP">
                British Pound (£)
              </option>
            </select>
          </PreferenceRow>

          {/* ==================================================
              DEFAULT PERIOD
          ================================================== */}

          <PreferenceRow
            icon={<FiCalendar />}
            title="Default Period"
            description="Default time range for Dashboard, Budgets, Savings and Insights."
          >
            <select
              value={defaultPeriod}
              onChange={(event) =>
                setDefaultPeriod(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 sm:w-60"
            >
              <option value="monthly">
                Monthly
              </option>

              <option value="yearly">
                Yearly
              </option>
            </select>
          </PreferenceRow>

          {/* ==================================================
              DEFAULT PAGE
          ================================================== */}

          <PreferenceRow
            icon={<FiHome />}
            title="Default Page"
            description="Choose which WealthTrack page should open first."
          >
            <select
              value={startPage}
              onChange={(event) =>
                setStartPage(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 sm:w-60"
            >
              <option value="dashboard">
                Dashboard
              </option>

              <option value="transactions">
                Transactions
              </option>

              <option value="budgets">
                Budgets
              </option>

              <option value="savings">
                Savings
              </option>

              <option value="insights">
                Insights
              </option>
            </select>
          </PreferenceRow>

          {/* ==================================================
              SAVE
          ================================================== */}

          <div className="flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-end">

            {saved && (
              <span className="text-sm text-emerald-400">
                ✓ Preferences saved
              </span>
            )}

            <button
              type="button"
              onClick={
                handleSavePreferences
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <FiSave />
              Save Preferences
            </button>

          </div>

        </div>
      </section>

      {/* ======================================================
          APPLICATION INFO
      ====================================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="border-b border-slate-800 px-5 py-4">

          <h2 className="font-semibold text-white">
            Application
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            WealthTrack application information.
          </p>

        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2">

          <InfoCard
            icon={<FiInfo />}
            label="Application"
            value="WealthTrack"
          />

          <InfoCard
            icon={<FiInfo />}
            label="Version"
            value="1.0.0"
          />

        </div>
      </section>

    </div>
  );
};

/* ============================================================
   INFO CARD
============================================================ */

const InfoCard = ({
  icon,
  label,
  value,
  valueClass = "text-white",
}) => {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-4">

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300">
        {icon}
      </div>

      <div className="min-w-0">

        <p className="text-xs text-slate-500">
          {label}
        </p>

        <p
          className={`mt-1 truncate text-sm font-semibold ${valueClass}`}
        >
          {value}
        </p>

      </div>

    </div>
  );
};

/* ============================================================
   PREFERENCE ROW
============================================================ */

const PreferenceRow = ({
  icon,
  title,
  description,
  children,
}) => {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950/40 p-4 sm:flex-row sm:items-center sm:justify-between">

      <div className="flex items-start gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300">
          {icon}
        </div>

        <div>

          <p className="text-sm font-medium text-white">
            {title}
          </p>

          <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
            {description}
          </p>

        </div>

      </div>

      <div className="sm:shrink-0">
        {children}
      </div>

    </div>
  );
};

/* ============================================================
   CURRENCY LABEL
============================================================ */

const getCurrencyLabel = (
  currency
) => {
  switch (currency) {
    case "INR":
      return "Indian Rupee (₹)";

    case "USD":
      return "US Dollar ($)";

    case "EUR":
      return "Euro (€)";

    case "GBP":
      return "British Pound (£)";

    default:
      return currency || "INR";
  }
};

export default Profile;