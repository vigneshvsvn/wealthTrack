import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiActivity,
  FiArrowDownRight,
  FiArrowUpRight,
  FiBarChart2,
  FiCalendar,
  FiDollarSign,
  FiPieChart,
  FiTarget,
  FiTrendingDown,
  FiTrendingUp,
} from "react-icons/fi";

import {
  fetchTransactions,
} from "../features/transactions/transactionSlice";

import {
  fetchBudgets,
} from "../features/budgets/budgetSlice";


import { getCategories } from "../features/transactions/categoryService";

const EMPTY_ARRAY = [];

/* ============================================================
   HELPERS
============================================================ */

const formatCurrency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatPercent = (value = 0) =>
  `${Number(value || 0).toFixed(1)}%`;

const getMonthKey = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return `${parsed.getFullYear()}-${String(
    parsed.getMonth() + 1
  ).padStart(2, "0")}`;
};

const getYear = (date) => {
  if (!date) return null;

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.getFullYear();
};

const monthLabel = (monthKey) => {
  if (!monthKey) return "";

  const [year, month] = monthKey
    .split("-")
    .map(Number);

  return new Date(
    year,
    month - 1,
    1
  ).toLocaleDateString("en-IN", {
    month: "short",
  });
};

const fullMonthLabel = (monthKey) => {
  if (!monthKey) return "";

  const [year, month] = monthKey
    .split("-")
    .map(Number);

  return new Date(
    year,
    month - 1,
    1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const getCurrentMonth = () => {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
};

const getCurrentYear = () =>
  String(new Date().getFullYear());

const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), max);

const buildMonthRange = (year) => {
  return Array.from(
    { length: 12 },
    (_, index) =>
      `${year}-${String(index + 1).padStart(
        2,
        "0"
      )}`
  );
};

const getLastMonths = (count = 6) => {
  const result = [];
  const now = new Date();

  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - index,
      1
    );

    result.push(
      `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`
    );
  }

  return result;
};

/* ============================================================
   COMPONENT
============================================================ */

const Analytics = () => {
  const dispatch = useDispatch();

  /* ============================================================
     USER
  ============================================================ */

  const user = useSelector(
    (state) => state.auth?.user
  );

  const userId =
    user?.id ||
    user?.userId ||
    "USR001";

  /* ============================================================
     REDUX
  ============================================================ */

  const transactions = useSelector(
    (state) =>
      state.transactions?.items ??
      EMPTY_ARRAY
  );

  const budgets = useSelector(
    (state) =>
      state.budgets?.budgets ??
      EMPTY_ARRAY
  );

  /* ============================================================
     LOCAL
  ============================================================ */

  const [categories, setCategories] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [viewMode, setViewMode] =
    useState("monthly");

  const [selectedMonth, setSelectedMonth] =
    useState(getCurrentMonth());

  const [selectedYear, setSelectedYear] =
    useState(getCurrentYear());

  /* ============================================================
     LOAD DATA
  ============================================================ */

  useEffect(() => {
    const loadAnalyticsData = async () => {
      try {
        setLoading(true);
        setError("");

        const categoriesData =
          await getCategories();

        setCategories(
          Array.isArray(categoriesData)
            ? categoriesData
            : []
        );

        dispatch(
          fetchTransactions(userId)
        );

        dispatch(
          fetchBudgets(userId)
        );
      } catch (err) {
        console.error(
          "Unable to load analytics:",
          err
        );

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load analytics data."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAnalyticsData();
  }, [dispatch, userId]);

  /* ============================================================
     OPTIONS
  ============================================================ */

  const months = useMemo(() => {
    const currentYear =
      new Date().getFullYear();

    const result = [];

    for (
      let year = currentYear - 5;
      year <= currentYear + 1;
      year += 1
    ) {
      for (
        let month = 1;
        month <= 12;
        month += 1
      ) {
        const value = `${year}-${String(
          month
        ).padStart(2, "0")}`;

        result.push({
          value,
          label: fullMonthLabel(value),
        });
      }
    }

    return result;
  }, []);

  const years = useMemo(() => {
    const currentYear =
      new Date().getFullYear();

    return Array.from(
      { length: 7 },
      (_, index) =>
        String(currentYear - 5 + index)
    );
  }, []);

  /* ============================================================
     SELECTED PERIOD
  ============================================================ */

  const isSelectedPeriod = (date) => {
    if (!date) return false;

    if (viewMode === "monthly") {
      return (
        getMonthKey(date) ===
        selectedMonth
      );
    }

    return (
      String(getYear(date)) ===
      String(selectedYear)
    );
  };

  const selectedPeriodTransactions =
    useMemo(
      () =>
        transactions.filter(
          (transaction) =>
            String(
              transaction.userId
            ) === String(userId) &&
            isSelectedPeriod(
              transaction.date
            )
        ),
      [
        transactions,
        userId,
        viewMode,
        selectedMonth,
        selectedYear,
      ]
    );

  /* ============================================================
     CURRENT METRICS
  ============================================================ */

  const totalIncome = useMemo(
    () =>
      selectedPeriodTransactions
        .filter(
          (transaction) =>
            transaction.type === "INCOME"
        )
        .reduce(
          (sum, transaction) =>
            sum +
            Number(
              transaction.amount || 0
            ),
          0
        ),
    [selectedPeriodTransactions]
  );

  const totalExpense = useMemo(
    () =>
      selectedPeriodTransactions
        .filter(
          (transaction) =>
            transaction.type === "EXPENSE"
        )
        .reduce(
          (sum, transaction) =>
            sum +
            Number(
              transaction.amount || 0
            ),
          0
        ),
    [selectedPeriodTransactions]
  );

  const totalSavings = useMemo(
    () =>
      selectedPeriodTransactions
        .filter(
          (transaction) =>
            transaction.type === "SAVINGS"
        )
        .reduce(
          (sum, transaction) =>
            sum +
            Number(
              transaction.amount || 0
            ),
          0
        ),
    [selectedPeriodTransactions]
  );

  const netCashFlow =
    totalIncome - totalExpense;

  const savingsRate =
    totalIncome > 0
      ? (totalSavings /
          totalIncome) *
        100
      : 0;

  const expenseRatio =
    totalIncome > 0
      ? (totalExpense /
          totalIncome) *
        100
      : 0;

  /* ============================================================
     CATEGORY ANALYSIS
  ============================================================ */

  const getCategoryName = (categoryId) => {
    const category =
      categories.find(
        (item) =>
          item.id === categoryId
      );

    return (
      category?.name ||
      "Unknown Category"
    );
  };

  const expenseByCategory =
    useMemo(() => {
      const map = {};

      selectedPeriodTransactions
        .filter(
          (transaction) =>
            transaction.type === "EXPENSE"
        )
        .forEach((transaction) => {
          const categoryId =
            transaction.categoryId ||
            "UNKNOWN";

          map[categoryId] =
            (map[categoryId] || 0) +
            Number(
              transaction.amount || 0
            );
        });

      return Object.entries(map)
        .map(
          ([
            categoryId,
            amount,
          ]) => ({
            categoryId,
            name:
              getCategoryName(
                categoryId
              ),
            amount,
            percentage:
              totalExpense > 0
                ? (amount /
                    totalExpense) *
                  100
                : 0,
          })
        )
        .sort(
          (a, b) =>
            b.amount - a.amount
        );
    }, [
      selectedPeriodTransactions,
      categories,
      totalExpense,
    ]);

  const topCategory =
    expenseByCategory[0] || null;

  /* ============================================================
     BUDGET ANALYSIS
  ============================================================ */

  const selectedBudgets =
    useMemo(() => {
      if (
        viewMode === "monthly"
      ) {
        return budgets.filter(
          (budget) =>
            budget.month ===
            selectedMonth
        );
      }

      return budgets.filter(
        (budget) =>
          budget.month &&
          budget.month.startsWith(
            selectedYear
          )
      );
    }, [
      budgets,
      viewMode,
      selectedMonth,
      selectedYear,
    ]);

  const budgetAnalysis =
    useMemo(() => {
      const expenseMap = {};

      selectedPeriodTransactions
        .filter(
          (transaction) =>
            transaction.type === "EXPENSE"
        )
        .forEach((transaction) => {
          const categoryId =
            transaction.categoryId;

          expenseMap[categoryId] =
            (expenseMap[categoryId] ||
              0) +
            Number(
              transaction.amount || 0
            );
        });

      return selectedBudgets
        .map((budget) => {
          const categoryId =
            budget.categoryId ||
            budget.category;

          const limit =
            Number(
              budget.amount ??
                budget.budgetAmount ??
                budget.limit ??
                0
            );

          const spent =
            Number(
              expenseMap[categoryId] || 0
            );

          const utilization =
            limit > 0
              ? (spent / limit) * 100
              : 0;

          return {
            id: budget.id,
            categoryId,
            name:
              getCategoryName(
                categoryId
              ),
            limit,
            spent,
            remaining:
              limit - spent,
            utilization,
          };
        })
        .sort(
          (a, b) =>
            b.utilization -
            a.utilization
        );
    }, [
      selectedBudgets,
      selectedPeriodTransactions,
      categories,
    ]);

  const totalBudget = useMemo(
    () =>
      budgetAnalysis.reduce(
        (sum, item) =>
          sum + item.limit,
        0
      ),
    [budgetAnalysis]
  );

  const totalBudgetSpent =
    useMemo(
      () =>
        budgetAnalysis.reduce(
          (sum, item) =>
            sum + item.spent,
          0
        ),
      [budgetAnalysis]
    );

  const totalBudgetRemaining =
    totalBudget -
    totalBudgetSpent;

  const budgetUtilization =
    totalBudget > 0
      ? (totalBudgetSpent /
          totalBudget) *
        100
      : 0;

  /* ============================================================
     TREND DATA
  ============================================================ */

  const trendMonths = useMemo(() => {
    if (viewMode === "yearly") {
      return buildMonthRange(
        Number(selectedYear)
      );
    }

    return getLastMonths(6);
  }, [
    viewMode,
    selectedYear,
  ]);

  const trendData = useMemo(() => {
    return trendMonths.map(
      (monthKey) => {
        const monthTransactions =
          transactions.filter(
            (transaction) =>
              String(
                transaction.userId
              ) ===
                String(userId) &&
              getMonthKey(
                transaction.date
              ) === monthKey
          );

        const income =
          monthTransactions
            .filter(
              (transaction) =>
                transaction.type ===
                "INCOME"
            )
            .reduce(
              (sum, transaction) =>
                sum +
                Number(
                  transaction.amount ||
                    0
                ),
              0
            );

        const expense =
          monthTransactions
            .filter(
              (transaction) =>
                transaction.type ===
                "EXPENSE"
            )
            .reduce(
              (sum, transaction) =>
                sum +
                Number(
                  transaction.amount ||
                    0
                ),
              0
            );

        const savings =
          monthTransactions
            .filter(
              (transaction) =>
                transaction.type ===
                "SAVINGS"
            )
            .reduce(
              (sum, transaction) =>
                sum +
                Number(
                  transaction.amount ||
                    0
                ),
              0
            );

        return {
          monthKey,
          label:
            monthLabel(monthKey),
          income,
          expense,
          savings,
        };
      }
    );
  }, [
    trendMonths,
    transactions,
    userId,
  ]);

  const maxTrendValue =
    Math.max(
      1,
      ...trendData.flatMap(
        (item) => [
          item.income,
          item.expense,
          item.savings,
        ]
      )
    );

  /* ============================================================
     MONTHLY/YEARLY CATEGORY COUNT
  ============================================================ */

  const highestSpendingMonth =
    useMemo(() => {
      if (
        trendData.length === 0
      ) {
        return null;
      }

      return [...trendData].sort(
        (a, b) =>
          b.expense - a.expense
      )[0];
    }, [trendData]);

  /* ============================================================
     TRANSACTION COUNTS
  ============================================================ */

  const incomeCount =
    selectedPeriodTransactions.filter(
      (item) =>
        item.type === "INCOME"
    ).length;

  const expenseCount =
    selectedPeriodTransactions.filter(
      (item) =>
        item.type === "EXPENSE"
    ).length;

  const savingsCount =
    selectedPeriodTransactions.filter(
      (item) =>
        item.type === "SAVINGS"
    ).length;

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Analytics
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Analysing your financial data...
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-400">
          Loading analytics...
        </div>
      </div>
    );
  }

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div className="space-y-6 pb-10">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-white">
            Analytics
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Explore your income, expenses, savings and spending trends.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">

          <div className="flex rounded-xl bg-slate-950 p-1">

            <button
              type="button"
              onClick={() =>
                setViewMode(
                  "monthly"
                )
              }
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                viewMode ===
                "monthly"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Monthly
            </button>

            <button
              type="button"
              onClick={() =>
                setViewMode(
                  "yearly"
                )
              }
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                viewMode ===
                "yearly"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Yearly
            </button>

          </div>

          {viewMode ===
          "monthly" ? (
            <select
              value={
                selectedMonth
              }
              onChange={(event) =>
                setSelectedMonth(
                  event.target.value
                )
              }
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            >
              {months.map(
                (month) => (
                  <option
                    key={
                      month.value
                    }
                    value={
                      month.value
                    }
                  >
                    {month.label}
                  </option>
                )
              )}
            </select>
          ) : (
            <select
              value={
                selectedYear
              }
              onChange={(event) =>
                setSelectedYear(
                  event.target.value
                )
              }
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            >
              {years.map(
                (year) => (
                  <option
                    key={year}
                    value={year}
                  >
                    {year}
                  </option>
                )
              )}
            </select>
          )}

        </div>

      </div>

      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* ======================================================
          SUMMARY CARDS
      ====================================================== */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

        <AnalyticsCard
          title="Income"
          value={formatCurrency(
            totalIncome
          )}
          icon={
            <FiArrowUpRight />
          }
          iconClass="bg-emerald-950/60 text-emerald-400"
          valueClass="text-emerald-400"
        />

        <AnalyticsCard
          title="Expenses"
          value={formatCurrency(
            totalExpense
          )}
          icon={
            <FiArrowDownRight />
          }
          iconClass="bg-red-950/60 text-red-400"
          valueClass="text-red-400"
        />

        <AnalyticsCard
          title="Savings"
          value={formatCurrency(
            totalSavings
          )}
          icon={
            <FiDollarSign />
          }
          iconClass="bg-cyan-950/60 text-cyan-400"
          valueClass="text-cyan-400"
        />

        <AnalyticsCard
          title="Savings Rate"
          value={formatPercent(
            savingsRate
          )}
          icon={<FiTarget />}
          iconClass="bg-violet-950/60 text-violet-400"
          valueClass="text-violet-400"
        />

        <AnalyticsCard
          title="Net Cash Flow"
          value={formatCurrency(
            netCashFlow
          )}
          icon={
            netCashFlow >=
            0 ? (
              <FiTrendingUp />
            ) : (
              <FiTrendingDown />
            )
          }
          iconClass={
            netCashFlow >= 0
              ? "bg-emerald-950/60 text-emerald-400"
              : "bg-red-950/60 text-red-400"
          }
          valueClass={
            netCashFlow >= 0
              ? "text-emerald-400"
              : "text-red-400"
          }
        />

      </section>

      {/* ======================================================
          TREND
      ====================================================== */}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

          <div>
            <h2 className="font-semibold text-white">
              Financial Trend
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Income, expenses and savings
            </p>
          </div>

          <FiActivity className="text-xl text-slate-600" />

        </div>

        <div className="p-5">

          {/* LEGEND */}

          <div className="mb-5 flex flex-wrap gap-5 text-xs">

            <Legend
              color="bg-emerald-500"
              label="Income"
            />

            <Legend
              color="bg-red-500"
              label="Expenses"
            />

            <Legend
              color="bg-cyan-500"
              label="Savings"
            />

          </div>

          {/* CHART */}

          <div
            className={`grid items-end gap-3 ${
              trendData.length >
              8
                ? "grid-cols-12"
                : `grid-cols-${Math.max(
                    1,
                    trendData.length
                  )}`
            }`}
            style={{
              minHeight: 280,
              gridTemplateColumns: `repeat(${trendData.length}, minmax(0, 1fr))`,
            }}
          >

            {trendData.map(
              (item) => (
                <div
                  key={
                    item.monthKey
                  }
                  className="flex h-64 min-w-0 flex-col justify-end"
                >

                  <div className="flex h-full items-end justify-center gap-1">

                    <Bar
                      value={
                        item.income
                      }
                      max={
                        maxTrendValue
                      }
                      className="bg-emerald-500"
                      tooltip={`Income: ${formatCurrency(
                        item.income
                      )}`}
                    />

                    <Bar
                      value={
                        item.expense
                      }
                      max={
                        maxTrendValue
                      }
                      className="bg-red-500"
                      tooltip={`Expense: ${formatCurrency(
                        item.expense
                      )}`}
                    />

                    <Bar
                      value={
                        item.savings
                      }
                      max={
                        maxTrendValue
                      }
                      className="bg-cyan-500"
                      tooltip={`Savings: ${formatCurrency(
                        item.savings
                      )}`}
                    />

                  </div>

                  <p className="mt-3 truncate text-center text-[10px] text-slate-500">
                    {item.label}
                  </p>

                </div>
              )
            )}

          </div>

        </div>
      </section>

      {/* ======================================================
          CATEGORY + BUDGET
      ====================================================== */}

      <section className="grid gap-4 xl:grid-cols-2">

        {/* CATEGORY ANALYSIS */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60">

          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

            <div>
              <h2 className="font-semibold text-white">
                Expense by Category
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Highest spending categories
              </p>
            </div>

            <FiPieChart className="text-slate-600" />

          </div>

          {expenseByCategory.length ===
          0 ? (

            <div className="px-6 py-10 text-center text-sm text-slate-500">
              No expense data available.
            </div>

          ) : (

            <div className="divide-y divide-slate-800">

              {expenseByCategory
                .slice(0, 7)
                .map(
                  (
                    category
                  ) => (

                    <div
                      key={
                        category.categoryId
                      }
                      className="px-5 py-4"
                    >

                      <div className="mb-2 flex items-center justify-between">

                        <span className="text-sm font-medium text-slate-300">
                          {category.name}
                        </span>

                        <div className="text-right">

                          <span className="font-semibold text-white">
                            {formatCurrency(
                              category.amount
                            )}
                          </span>

                          <span className="ml-2 text-xs text-slate-500">
                            {formatPercent(
                              category.percentage
                            )}
                          </span>

                        </div>

                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">

                        <div
                          className="h-full rounded-full bg-red-500/80"
                          style={{
                            width: `${clamp(
                              category.percentage,
                              0,
                              100
                            )}%`,
                          }}
                        />

                      </div>

                    </div>

                  )
                )}

            </div>

          )}

        </div>

        {/* BUDGET ANALYSIS */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60">

          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

            <div>
              <h2 className="font-semibold text-white">
                Budget vs Actual
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Planned spending compared with actual expenses
              </p>
            </div>

            <FiTarget className="text-slate-600" />

          </div>

          <div className="p-5">

            <div className="grid gap-3 sm:grid-cols-3">

              <MiniMetric
                label="Budget"
                value={formatCurrency(
                  totalBudget
                )}
              />

              <MiniMetric
                label="Actual"
                value={formatCurrency(
                  totalBudgetSpent
                )}
                valueClass={
                  totalBudgetSpent >
                  totalBudget
                    ? "text-red-400"
                    : "text-white"
                }
              />

              <MiniMetric
                label="Remaining"
                value={formatCurrency(
                  totalBudgetRemaining
                )}
                valueClass={
                  totalBudgetRemaining >=
                  0
                    ? "text-emerald-400"
                    : "text-red-400"
                }
              />

            </div>

            <div className="mt-5">

              <div className="mb-2 flex items-center justify-between text-xs">

                <span className="text-slate-500">
                  Budget utilization
                </span>

                <span
                  className={`font-semibold ${
                    budgetUtilization >
                    100
                      ? "text-red-400"
                      : budgetUtilization >=
                        80
                      ? "text-amber-400"
                      : "text-emerald-400"
                  }`}
                >
                  {formatPercent(
                    budgetUtilization
                  )}
                </span>

              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">

                <div
                  className={`h-full rounded-full ${
                    budgetUtilization >
                    100
                      ? "bg-red-500"
                      : budgetUtilization >=
                        80
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                  style={{
                    width: `${clamp(
                      budgetUtilization,
                      0,
                      100
                    )}%`,
                  }}
                />

              </div>

            </div>

            <div className="mt-5 space-y-3">

              {budgetAnalysis
                .slice(0, 6)
                .map(
                  (budget) => (

                    <div
                      key={
                        budget.id
                      }
                      className="rounded-xl bg-slate-950/40 p-3"
                    >

                      <div className="flex items-center justify-between">

                        <span className="text-xs font-medium text-slate-300">
                          {budget.name}
                        </span>

                        <span
                          className={`text-xs font-semibold ${
                            budget.utilization >
                            100
                              ? "text-red-400"
                              : budget.utilization >=
                                80
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {formatPercent(
                            budget.utilization
                          )}
                        </span>

                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">

                        <span>
                          {formatCurrency(
                            budget.spent
                          )}
                        </span>

                        <span>
                          /
                          {formatCurrency(
                            budget.limit
                          )}
                        </span>

                      </div>

                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">

                        <div
                          className={`h-full rounded-full ${
                            budget.utilization >
                            100
                              ? "bg-red-500"
                              : budget.utilization >=
                                80
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${clamp(
                              budget.utilization,
                              0,
                              100
                            )}%`,
                          }}
                        />

                      </div>

                    </div>

                  )
                )}

            </div>

            {budgetAnalysis.length ===
              0 && (

              <div className="py-8 text-center text-sm text-slate-500">
                No budgets configured for this period.
              </div>

            )}

          </div>
        </div>

      </section>

      {/* ======================================================
          ACTIVITY SUMMARY
      ====================================================== */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <ActivityCard
          label="Income Transactions"
          value={incomeCount}
          icon={
            <FiArrowUpRight />
          }
          iconClass="bg-emerald-950/60 text-emerald-400"
        />

        <ActivityCard
          label="Expense Transactions"
          value={expenseCount}
          icon={
            <FiArrowDownRight />
          }
          iconClass="bg-red-950/60 text-red-400"
        />

        <ActivityCard
          label="Savings Transactions"
          value={savingsCount}
          icon={
            <FiDollarSign />
          }
          iconClass="bg-cyan-950/60 text-cyan-400"
        />

        <ActivityCard
          label="Highest Expense Month"
          value={
            highestSpendingMonth
              ? formatCurrency(
                  highestSpendingMonth.expense
                )
              : "₹0"
          }
          subtitle={
            highestSpendingMonth
              ? highestSpendingMonth.label
              : "No data"
          }
          icon={
            <FiTrendingUp />
          }
          iconClass="bg-amber-950/60 text-amber-400"
        />

      </section>

      {/* ======================================================
          KEY FINDINGS
      ====================================================== */}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="border-b border-slate-800 px-5 py-4">

          <h2 className="font-semibold text-white">
            Key Findings
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Quick interpretation of the selected period
          </p>

        </div>

        <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">

          <FindingCard
            title="Top Spending Category"
            value={
              topCategory?.name ||
              "No data"
            }
            description={
              topCategory
                ? `${formatCurrency(
                    topCategory.amount
                  )} · ${formatPercent(
                    topCategory.percentage
                  )} of expenses`
                : "No expenses recorded."
            }
            icon={
              <FiPieChart />
            }
          />

          <FindingCard
            title="Savings Position"
            value={formatPercent(
              savingsRate
            )}
            description={
              totalIncome > 0
                ? `${formatCurrency(
                    totalSavings
                  )} saved from ${formatCurrency(
                    totalIncome
                  )} income.`
                : "No income recorded for this period."
            }
            icon={
              <FiTarget />
            }
          />

          <FindingCard
            title="Budget Position"
            value={formatPercent(
              budgetUtilization
            )}
            description={
              totalBudget > 0
                ? `${formatCurrency(
                    Math.max(
                      totalBudgetRemaining,
                      0
                    )
                  )} remaining from budget.`
                : "No budget configured."
            }
            icon={
              <FiBarChart2 />
            }
          />

        </div>

      </section>

    </div>
  );
};

/* ============================================================
   ANALYTICS CARD
============================================================ */

const AnalyticsCard = ({
  title,
  value,
  icon,
  iconClass,
  valueClass,
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

      <div className="flex items-start justify-between gap-3">

        <div>

          <p className="text-xs text-slate-500">
            {title}
          </p>

          <p
            className={`mt-2 text-xl font-bold ${valueClass}`}
          >
            {value}
          </p>

        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
};

/* ============================================================
   BAR
============================================================ */

const Bar = ({
  value,
  max,
  className,
  tooltip,
}) => {
  const height =
    max > 0
      ? (value / max) * 100
      : 0;

  return (
    <div
      className="group flex h-full w-full max-w-4 items-end justify-center"
      title={tooltip}
    >
      <div
        className={`w-full rounded-t-sm transition-all ${className}`}
        style={{
          height: `${clamp(
            height,
            2,
            100
          )}%`,
        }}
      />
    </div>
  );
};

/* ============================================================
   LEGEND
============================================================ */

const Legend = ({
  color,
  label,
}) => {
  return (
    <div className="flex items-center gap-2">

      <span
        className={`h-2.5 w-2.5 rounded-full ${color}`}
      />

      <span className="text-slate-400">
        {label}
      </span>

    </div>
  );
};

/* ============================================================
   MINI METRIC
============================================================ */

const MiniMetric = ({
  label,
  value,
  valueClass = "text-white",
}) => {
  return (
    <div className="rounded-xl bg-slate-800/70 p-3">

      <p className="text-[11px] text-slate-500">
        {label}
      </p>

      <p
        className={`mt-1 text-sm font-semibold ${valueClass}`}
      >
        {value}
      </p>

    </div>
  );
};

/* ============================================================
   ACTIVITY CARD
============================================================ */

const ActivityCard = ({
  label,
  value,
  subtitle,
  icon,
  iconClass,
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

      <div className="flex items-center gap-3">

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>

        <div className="min-w-0">

          <p className="text-xs text-slate-500">
            {label}
          </p>

          <p className="mt-1 truncate text-lg font-bold text-white">
            {value}
          </p>

          {subtitle && (
            <p className="mt-1 text-[11px] text-slate-600">
              {subtitle}
            </p>
          )}

        </div>

      </div>

    </div>
  );
};

/* ============================================================
   FINDING CARD
============================================================ */

const FindingCard = ({
  title,
  value,
  description,
  icon,
}) => {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">

      <div className="flex items-center gap-3">

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-300">
          {icon}
        </div>

        <div className="min-w-0">

          <p className="text-xs text-slate-500">
            {title}
          </p>

          <p className="mt-1 text-sm font-semibold text-white">
            {value}
          </p>

        </div>

      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500">
        {description}
      </p>

    </div>
  );
};

export default Analytics;