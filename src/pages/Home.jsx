import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiBarChart2,
  FiDollarSign,
  FiShield,
  FiTarget,
  FiTrendingUp,
} from "react-icons/fi";

const Home = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* ======================================================
          NAVBAR
      ====================================================== */}

      <header className="border-b border-slate-800 bg-slate-950/95">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          {/* BRAND */}

          <Link
            to="/"
            className="group"
          >
            <h1 className="text-2xl font-bold text-emerald-400 transition group-hover:text-emerald-300">
              WealthTrack
            </h1>

            <p className="text-xs text-slate-600">
              Track. Save. Build Wealth.
            </p>
          </Link>

          {/* NAV */}

          <div className="flex items-center gap-3">

            <Link
              to="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Sign In
            </Link>

            <Link
              to="/signup"
              className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Get Started
            </Link>

          </div>

        </div>

      </header>

      {/* ======================================================
          HERO
      ====================================================== */}

      <main>

        <section className="relative overflow-hidden">

          {/* Background decoration */}

          <div className="pointer-events-none absolute inset-0">

            <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="absolute right-0 top-40 h-72 w-72 rounded-full bg-cyan-500/5 blur-3xl" />

          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">

            {/* LEFT */}

            <div>

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-900/60 bg-emerald-950/40 px-3 py-1.5 text-xs font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Personal Finance Management
              </div>

              <h2 className="max-w-2xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">

                Take control of your{" "}
                <span className="text-emerald-400">
                  money.
                </span>

              </h2>

              <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
                Track your income and expenses,
                manage budgets, build savings goals,
                and understand your financial habits
                with WealthTrack.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Start Tracking
                  <FiArrowRight />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-700 px-6 py-3.5 text-sm font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-900 hover:text-white"
                >
                  Sign In
                </Link>

              </div>

              <p className="mt-5 text-xs text-slate-600">
                Simple. Clear. Built around your financial data.
              </p>

            </div>

            {/* RIGHT - DASHBOARD PREVIEW */}

            <div className="relative">

              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4 shadow-2xl shadow-black/30 backdrop-blur">

                {/* Preview header */}

                <div className="flex items-center justify-between border-b border-slate-800 pb-4">

                  <div>

                    <p className="text-xs text-slate-500">
                      Financial Overview
                    </p>

                    <p className="mt-1 text-lg font-semibold text-white">
                      August 2026
                    </p>

                  </div>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
                    <FiBarChart2 />
                  </div>

                </div>

                {/* Preview cards */}

                <div className="mt-4 grid grid-cols-2 gap-3">

                  <PreviewCard
                    label="Income"
                    value="₹86,000"
                    icon={<FiTrendingUp />}
                    iconClass="bg-emerald-950/60 text-emerald-400"
                    valueClass="text-emerald-400"
                  />

                  <PreviewCard
                    label="Expenses"
                    value="₹25,220"
                    icon={<FiDollarSign />}
                    iconClass="bg-red-950/50 text-red-400"
                    valueClass="text-red-400"
                  />

                  <PreviewCard
                    label="Savings"
                    value="₹5,000"
                    icon={<FiTarget />}
                    iconClass="bg-cyan-950/60 text-cyan-400"
                    valueClass="text-cyan-400"
                  />

                  <PreviewCard
                    label="Budget Remaining"
                    value="₹9,778"
                    icon={<FiShield />}
                    iconClass="bg-violet-950/60 text-violet-400"
                    valueClass="text-violet-400"
                  />

                </div>

                {/* Preview trend */}

                <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/50 p-4">

                  <div className="flex items-center justify-between">

                    <div>
                      <p className="text-xs text-slate-500">
                        Spending Overview
                      </p>

                      <p className="mt-1 text-sm font-semibold text-white">
                        Within budget
                      </p>
                    </div>

                    <span className="text-xs font-medium text-emerald-400">
                      72%
                    </span>

                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">

                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: "72%",
                      }}
                    />

                  </div>

                  <div className="mt-3 flex justify-between text-[11px] text-slate-600">

                    <span>
                      ₹25,220 spent
                    </span>

                    <span>
                      ₹34,998 budget
                    </span>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ====================================================
            FEATURES
        ==================================================== */}

        <section className="border-t border-slate-900 bg-slate-950">

          <div className="mx-auto max-w-7xl px-6 py-20">

            <div className="mx-auto max-w-2xl text-center">

              <p className="text-sm font-medium text-emerald-400">
                Everything in one place
              </p>

              <h3 className="mt-3 text-3xl font-bold text-white">
                Build better financial habits.
              </h3>

              <p className="mt-4 text-sm leading-6 text-slate-500 sm:text-base">
                WealthTrack connects your transactions,
                budgets, savings and analysis into one
                simple financial workspace.
              </p>

            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">

              <FeatureCard
                icon={<FiDollarSign />}
                title="Track Transactions"
                text="Record income, expenses and savings with clear financial history."
              />

              <FeatureCard
                icon={<FiTarget />}
                title="Manage Budgets"
                text="Set spending limits and compare planned budgets with actual expenses."
              />

              <FeatureCard
                icon={<FiTrendingUp />}
                title="Build Savings"
                text="Create goals and track your contributions toward each target."
              />

              <FeatureCard
                icon={<FiBarChart2 />}
                title="Understand Your Money"
                text="Explore trends, spending patterns and actionable financial insights."
              />

            </div>

          </div>

        </section>

        {/* ====================================================
            CTA
        ==================================================== */}

        <section className="border-t border-slate-900">

          <div className="mx-auto max-w-7xl px-6 py-20">

            <div className="overflow-hidden rounded-3xl border border-emerald-900/40 bg-emerald-950/20 p-8 text-center sm:p-12">

              <h3 className="text-3xl font-bold text-white">
                Ready to build better money habits?
              </h3>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-400">
                Start tracking today and turn your financial
                data into better decisions tomorrow.
              </p>

              <Link
                to="/signup"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Create Your Account
                <FiArrowRight />
              </Link>

            </div>

          </div>

        </section>

      </main>

      {/* ======================================================
          FOOTER
      ====================================================== */}

      <footer className="border-t border-slate-800">

        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">

          <div>

            <p className="font-semibold text-emerald-400">
              WealthTrack
            </p>

            <p className="mt-1 text-xs text-slate-600">
              Track. Save. Build Wealth.
            </p>

          </div>

          <p className="text-xs text-slate-600">
            © 2026 WealthTrack. Personal finance made simple.
          </p>

        </div>

      </footer>

    </div>
  );
};

/* ============================================================
   PREVIEW CARD
============================================================ */

const PreviewCard = ({
  label,
  value,
  icon,
  iconClass,
  valueClass,
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">

      <div className="flex items-start justify-between gap-2">

        <div>

          <p className="text-[11px] text-slate-600">
            {label}
          </p>

          <p
            className={`mt-2 text-lg font-bold ${valueClass}`}
          >
            {value}
          </p>

        </div>

        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconClass}`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
};

/* ============================================================
   FEATURE CARD
============================================================ */

const FeatureCard = ({
  icon,
  title,
  text,
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-slate-700 hover:bg-slate-900">

      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-emerald-400">
        {icon}
      </div>

      <h4 className="mt-5 font-semibold text-white">
        {title}
      </h4>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {text}
      </p>

    </div>
  );
};

export default Home;