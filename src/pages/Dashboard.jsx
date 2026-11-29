import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  FiArrowDownRight,
  FiArrowUpRight,
  FiCalendar,
  FiDollarSign,
  FiPieChart,
  FiTrendingUp,
} from "react-icons/fi";

import { fetchTransactions } from "../features/transactions/transactionSlice";
import { fetchBudgets } from "../features/budgets/budgetSlice";
import { getCategories } from "../features/transactions/categoryService";

const EMPTY_ARRAY = [];

function Dashboard() {
  const dispatch = useDispatch();

  // =========================================================
  // AUTH
  // =========================================================

  const user = useSelector((state) => state.auth?.user);

  // =========================================================
  // REDUX DATA
  // IMPORTANT:
  // Transactions slice uses "items", not "transactions"
  // =========================================================

  const transactions = useSelector(
    (state) => state.transactions?.items ?? EMPTY_ARRAY
  );

  const transactionsLoading = useSelector(
    (state) => state.transactions?.loading ?? false
  );

  const transactionsError = useSelector(
    (state) => state.transactions?.error ?? null
  );

  const budgets = useSelector(
    (state) => state.budgets?.budgets ?? EMPTY_ARRAY
  );

  const budgetsLoading = useSelector(
    (state) => state.budgets?.loading ?? false
  );

  const budgetsError = useSelector(
    (state) => state.budgets?.error ?? null
  );

  // =========================================================
  // LOCAL STATE
  // =========================================================

  const [categories, setCategories] = useState([]);

  const [viewMode, setViewMode] = useState("monthly");

  // Current month: YYYY-MM
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  // Current year: YYYY
  const [selectedYear, setSelectedYear] = useState(() => {
    return String(new Date().getFullYear());
  });

  // =========================================================
  // FETCH DATA
  // =========================================================

  useEffect(() => {
    if (!user?.id) return;

    dispatch(fetchTransactions(user.id));
    dispatch(fetchBudgets(user.id));

    const loadCategories = async () => {
      try {
        const data = await getCategories();

        setCategories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Unable to load categories:", error);
        setCategories([]);
      }
    };

    loadCategories();
  }, [dispatch, user?.id]);

  // =========================================================
  // HELPERS
  // =========================================================

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(
      (item) => String(item.id) === String(categoryId)
    );

    return category?.name || "Uncategorized";
  };

  /**
   * Safely get YYYY-MM from transaction date.
   *
   * Using split first avoids timezone-related month changes
   * for values such as "2026-08-01".
   */
  const getTransactionMonth = (date) => {
    if (!date) return "";

    const value = String(date);

    if (/^\d{4}-\d{2}/.test(value)) {
      return value.substring(0, 7);
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return `${parsedDate.getFullYear()}-${String(
      parsedDate.getMonth() + 1
    ).padStart(2, "0")}`;
  };

  const getTransactionYear = (date) => {
    if (!date) return "";

    const value = String(date);

    if (/^\d{4}/.test(value)) {
      return value.substring(0, 4);
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return String(parsedDate.getFullYear());
  };

  const formatMonth = (monthValue) => {
    if (!monthValue) return "";

    const [year, month] = monthValue.split("-");

    return new Date(
      Number(year),
      Number(month) - 1,
      1
    ).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  };

  const formatYear = (year) => {
    return year ? String(year) : "";
  };

  const getBudgetMonth = (budget) => {
    if (!budget) return "";

    /*
     * Current budget structure uses:
     * budget.month = "YYYY-MM"
     */

    if (budget.month) {
      return String(budget.month).substring(0, 7);
    }

    return "";
  };

  const getBudgetAmount = (budget) => {
    return Number(
      budget?.amount ??
        budget?.budgetAmount ??
        budget?.limit ??
        budget?.monthlyLimit ??
        0
    );
  };

  // =========================================================
  // MONTH OPTIONS
  // =========================================================

  const monthOptions = useMemo(() => {
    const months = new Set();

    transactions.forEach((transaction) => {
      const month = getTransactionMonth(transaction.date);

      if (month) {
        months.add(month);
      }
    });

    budgets.forEach((budget) => {
      const month = getBudgetMonth(budget);

      if (month) {
        months.add(month);
      }
    });

    // Always include current selection
    months.add(selectedMonth);

    return [...months].sort().reverse();
  }, [transactions, budgets, selectedMonth]);

  // =========================================================
  // YEAR OPTIONS
  // =========================================================

  const yearOptions = useMemo(() => {
    const years = new Set();

    transactions.forEach((transaction) => {
      const year = getTransactionYear(transaction.date);

      if (year) {
        years.add(year);
      }
    });

    budgets.forEach((budget) => {
      const month = getBudgetMonth(budget);

      if (month) {
        years.add(month.substring(0, 4));
      }
    });

    // Always include current selection
    years.add(selectedYear);

    return [...years].sort().reverse();
  }, [transactions, budgets, selectedYear]);

  // =========================================================
  // SELECTED PERIOD TRANSACTIONS
  // =========================================================

  const selectedTransactions = useMemo(() => {
    if (viewMode === "monthly") {
      return transactions.filter(
        (transaction) =>
          getTransactionMonth(transaction.date) === selectedMonth
      );
    }

    return transactions.filter(
      (transaction) =>
        getTransactionYear(transaction.date) === selectedYear
    );
  }, [
    transactions,
    viewMode,
    selectedMonth,
    selectedYear,
  ]);

  // =========================================================
  // SELECTED PERIOD BUDGETS
  // =========================================================

  const selectedBudgets = useMemo(() => {
    if (viewMode === "monthly") {
      return budgets.filter(
        (budget) =>
          getBudgetMonth(budget) === selectedMonth
      );
    }

    // Yearly:
    // Add all monthly budgets belonging to selected year
    return budgets.filter((budget) => {
      const month = getBudgetMonth(budget);

      return month.startsWith(selectedYear);
    });
  }, [
    budgets,
    viewMode,
    selectedMonth,
    selectedYear,
  ]);

  // =========================================================
  // INCOME
  // =========================================================

  const periodIncome = useMemo(() => {
    return selectedTransactions
      .filter(
        (transaction) =>
          String(transaction.type).toUpperCase() === "INCOME"
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0
      );
  }, [selectedTransactions]);

  // =========================================================
  // EXPENSE
  // =========================================================

  const periodExpense = useMemo(() => {
    return selectedTransactions
      .filter(
        (transaction) =>
          String(transaction.type).toUpperCase() === "EXPENSE"
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0
      );
  }, [selectedTransactions]);

  // =========================================================
  // SAVINGS
  // =========================================================

  const periodSavings = useMemo(() => {
    return selectedTransactions
      .filter(
        (transaction) =>
          String(transaction.type).toUpperCase() === "SAVINGS"
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0
      );
  }, [selectedTransactions]);

  // =========================================================
  // BALANCE
  // =========================================================

  const periodBalance =
    periodIncome - periodExpense - periodSavings;

  // =========================================================
  // TOTAL BUDGET
  // =========================================================

  const totalBudget = useMemo(() => {
    return selectedBudgets.reduce(
      (total, budget) =>
        total + getBudgetAmount(budget),
      0
    );
  }, [selectedBudgets]);

  // =========================================================
  // BUDGET REMAINING
  // =========================================================

  const budgetRemaining =
    totalBudget > 0
      ? totalBudget - periodExpense
      : 0;

  // =========================================================
  // INCOME AFTER SPENDING
  // =========================================================

  const incomeAfterSpending =
    periodIncome - periodExpense - periodSavings;

  // =========================================================
  // EXPENSE BY CATEGORY
  // =========================================================

  const categoryExpenses = useMemo(() => {
    const expenseMap = {};

    selectedTransactions
      .filter(
        (transaction) =>
          String(transaction.type).toUpperCase() === "EXPENSE"
      )
      .forEach((transaction) => {
        const categoryId =
          transaction.categoryId || "uncategorized";

        if (!expenseMap[categoryId]) {
          expenseMap[categoryId] = 0;
        }

        expenseMap[categoryId] += Number(
          transaction.amount || 0
        );
      });

    return Object.entries(expenseMap)
      .map(([categoryId, amount]) => ({
        categoryId,
        name:
          categoryId === "uncategorized"
            ? "Uncategorized"
            : getCategoryName(categoryId),
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [selectedTransactions, categories]);

  // =========================================================
  // HIGHEST SPENDING CATEGORY
  // =========================================================

  const highestCategoryExpense =
    categoryExpenses.length > 0
      ? categoryExpenses[0]
      : null;

  // =========================================================
  // EXPENSE VS INCOME %
  // =========================================================

  const expensePercentage =
    periodIncome > 0
      ? Math.min(
          (periodExpense / periodIncome) * 100,
          100
        )
      : 0;

  // =========================================================
  // BUDGET UTILIZATION %
  // =========================================================

  const budgetPercentage =
    totalBudget > 0
      ? Math.min(
          (periodExpense / totalBudget) * 100,
          100
        )
      : 0;

  // =========================================================
  // RECENT TRANSACTIONS
  // =========================================================

  const recentTransactions = useMemo(() => {
    return [...selectedTransactions]
      .sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [selectedTransactions]);

  // =========================================================
  // PERIOD LABEL
  // =========================================================

  const periodLabel =
    viewMode === "monthly"
      ? formatMonth(selectedMonth)
      : formatYear(selectedYear);

  const periodTitle =
    viewMode === "monthly"
      ? "Monthly"
      : "Yearly";

  // =========================================================
  // LOADING
  // =========================================================

  const loading =
    transactionsLoading || budgetsLoading;

  // =========================================================
  // ERROR
  // =========================================================

  const error =
    transactionsError || budgetsError;

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-full bg-slate-950 text-white p-6">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-6">

        <h1 className="text-2xl font-bold">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Overview of your financial activity.
        </p>

      </div>

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">
          Unable to load some financial data.
        </div>
      )}

      {/* =====================================================
          PERIOD FILTER
      ===================================================== */}

      <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900/80 p-4">

        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

          {/* SELECTED PERIOD */}

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
              <FiCalendar className="text-xl" />
            </div>

            <div>

              <p className="text-xs text-slate-500">
                Selected {periodTitle}
              </p>

              <p className="text-sm font-semibold text-white">
                {periodLabel}
              </p>

            </div>

          </div>

          {/* FILTERS */}

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* MONTHLY / YEARLY */}

            <div className="flex rounded-lg border border-slate-700 bg-slate-800 p-1">

              <button
                type="button"
                onClick={() => setViewMode("monthly")}
                className={`rounded-md px-5 py-2 text-sm font-medium transition ${
                  viewMode === "monthly"
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Monthly
              </button>

              <button
                type="button"
                onClick={() => setViewMode("yearly")}
                className={`rounded-md px-5 py-2 text-sm font-medium transition ${
                  viewMode === "yearly"
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Yearly
              </button>

            </div>

            {/* MONTH SELECT */}

            {viewMode === "monthly" && (
              <select
                value={selectedMonth}
                onChange={(event) =>
                  setSelectedMonth(event.target.value)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500 sm:w-56"
              >
                {monthOptions.map((month) => (
                  <option
                    key={month}
                    value={month}
                  >
                    {formatMonth(month)}
                  </option>
                ))}
              </select>
            )}

            {/* YEAR SELECT */}

            {viewMode === "yearly" && (
              <select
                value={selectedYear}
                onChange={(event) =>
                  setSelectedYear(event.target.value)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500 sm:w-56"
              >
                {yearOptions.map((year) => (
                  <option
                    key={year}
                    value={year}
                  >
                    {year}
                  </option>
                ))}
              </select>
            )}

          </div>

        </div>

      </div>

      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {/* INCOME */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-xs text-slate-400">
                {periodTitle} Income
              </p>

              <p className="mt-3 text-2xl font-bold text-emerald-400">
                {formatCurrency(periodIncome)}
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
              <FiArrowUpRight className="text-xl" />
            </div>

          </div>

        </div>

        {/* EXPENSE */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-xs text-slate-400">
                {periodTitle} Expense
              </p>

              <p className="mt-3 text-2xl font-bold text-red-400">
                {formatCurrency(periodExpense)}
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-950/60 text-red-400">
              <FiArrowDownRight className="text-xl" />
            </div>

          </div>

        </div>

        {/* SAVINGS */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-xs text-slate-400">
                {periodTitle} Savings
              </p>

              <p className="mt-3 text-2xl font-bold text-blue-400">
                {formatCurrency(periodSavings)}
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-950/60 text-blue-400">
              <FiDollarSign className="text-xl" />
            </div>

          </div>

        </div>

        {/* BALANCE */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-xs text-slate-400">
                {periodTitle} Balance
              </p>

              <p
                className={`mt-3 text-2xl font-bold ${
                  periodBalance >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {formatCurrency(periodBalance)}
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
              <FiTrendingUp className="text-xl" />
            </div>

          </div>

        </div>

        {/* BUDGET REMAINING */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-xs text-slate-400">
                Budget Remaining
              </p>

              <p
                className={`mt-3 text-2xl font-bold ${
                  budgetRemaining >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {formatCurrency(budgetRemaining)}
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
              <FiDollarSign className="text-xl" />
            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          FINANCIAL OVERVIEW + EXPENSE CATEGORY
      ===================================================== */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* FINANCIAL OVERVIEW */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 xl:col-span-2">

          <div className="border-b border-slate-800 p-5">

            <h2 className="font-semibold">
              Financial Overview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {periodLabel}
            </p>

          </div>

          <div className="p-5">

            {/* INCOME */}

            <div className="mb-6">

              <div className="mb-2 flex items-center justify-between">

                <span className="text-sm text-slate-400">
                  Income
                </span>

                <span className="text-sm font-semibold text-emerald-400">
                  {formatCurrency(periodIncome)}
                </span>

              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width:
                      periodIncome > 0
                        ? "100%"
                        : "0%",
                  }}
                />

              </div>

            </div>

            {/* EXPENSE */}

            <div className="mb-6">

              <div className="mb-2 flex items-center justify-between">

                <span className="text-sm text-slate-400">
                  Expense
                </span>

                <span className="text-sm font-semibold text-red-400">
                  {formatCurrency(periodExpense)}
                </span>

              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full bg-red-500 transition-all"
                  style={{
                    width: `${expensePercentage}%`,
                  }}
                />

              </div>

              <p className="mt-2 text-xs text-slate-500">
                {periodIncome > 0
                  ? `${Math.round(
                      expensePercentage
                    )}% of income spent`
                  : "No income recorded"}
              </p>

            </div>

            {/* BUDGET */}

            <div>

              <div className="mb-2 flex items-center justify-between">

                <span className="text-sm text-slate-400">
                  Budget Utilization
                </span>

                <span className="text-sm font-semibold text-white">
                  {formatCurrency(periodExpense)} /{" "}
                  {formatCurrency(totalBudget)}
                </span>

              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                <div
                  className={`h-full rounded-full transition-all ${
                    budgetPercentage >= 100
                      ? "bg-red-500"
                      : "bg-emerald-500"
                  }`}
                  style={{
                    width: `${budgetPercentage}%`,
                  }}
                />

              </div>

              <p className="mt-2 text-xs text-slate-500">

                {totalBudget > 0
                  ? `${Math.round(
                      budgetPercentage
                    )}% of budget used`
                  : "No budget configured"}

              </p>

            </div>

          </div>

        </div>

        {/* EXPENSE BY CATEGORY */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80">

          <div className="border-b border-slate-800 p-5">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-950/60 text-red-400">
                <FiPieChart className="text-xl" />
              </div>

              <div>

                <h2 className="font-semibold">
                  Expense by Category
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {periodLabel}
                </p>

              </div>

            </div>

          </div>

          <div className="p-5">

            {categoryExpenses.length === 0 ? (

              <div className="py-10 text-center">

                <p className="text-sm text-slate-400">
                  No expenses for this period.
                </p>

              </div>

            ) : (

              <div className="space-y-5">

                {categoryExpenses
                  .slice(0, 6)
                  .map((category) => {

                    const percentage =
                      periodExpense > 0
                        ? (category.amount /
                            periodExpense) *
                          100
                        : 0;

                    return (
                      <div
                        key={category.categoryId}
                      >

                        <div className="mb-2 flex items-center justify-between">

                          <span className="text-sm text-slate-300">
                            {category.name}
                          </span>

                          <span className="text-sm font-semibold text-white">
                            {formatCurrency(
                              category.amount
                            )}
                          </span>

                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-800">

                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{
                              width: `${percentage}%`,
                            }}
                          />

                        </div>

                        <p className="mt-1 text-xs text-slate-500">
                          {Math.round(
                            percentage
                          )}
                          %
                        </p>

                      </div>
                    );
                  })}

              </div>

            )}

          </div>

        </div>

      </div>

      {/* =====================================================
          BOTTOM GRID
      ===================================================== */}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* TOP SPENDING CATEGORY */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80">

          <div className="border-b border-slate-800 p-5">

            <h2 className="font-semibold">
              Top Spending Category
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Highest expense for {periodLabel}
            </p>

          </div>

          <div className="p-5">

            {highestCategoryExpense ? (

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-lg font-semibold text-white">
                    {highestCategoryExpense.name}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Your highest spending category
                  </p>

                </div>

                <div className="text-right">

                  <p className="text-xl font-bold text-red-400">
                    {formatCurrency(
                      highestCategoryExpense.amount
                    )}
                  </p>

                </div>

              </div>

            ) : (

              <p className="text-sm text-slate-400">
                No expense data available.
              </p>

            )}

          </div>

        </div>

        {/* PERIOD SUMMARY */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80">

          <div className="border-b border-slate-800 p-5">

            <h2 className="font-semibold">
              {periodTitle} Summary
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Quick financial snapshot
            </p>

          </div>

          <div className="grid grid-cols-2 gap-4 p-5">

            <div>

              <p className="text-xs text-slate-500">
                Total Budget
              </p>

              <p className="mt-1 font-semibold text-white">
                {formatCurrency(totalBudget)}
              </p>

            </div>

            <div>

              <p className="text-xs text-slate-500">
                Transactions
              </p>

              <p className="mt-1 font-semibold text-white">
                {selectedTransactions.length}
              </p>

            </div>

            <div>

              <p className="text-xs text-slate-500">
                Budget Remaining
              </p>

              <p
                className={`mt-1 font-semibold ${
                  budgetRemaining >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {formatCurrency(
                  budgetRemaining
                )}
              </p>

            </div>

            <div>

              <p className="text-xs text-slate-500">
                After Spending
              </p>

              <p
                className={`mt-1 font-semibold ${
                  incomeAfterSpending >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {formatCurrency(
                  incomeAfterSpending
                )}
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          RECENT TRANSACTIONS
      ===================================================== */}

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/80">

        <div className="border-b border-slate-800 p-5">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="font-semibold">
                Recent Transactions
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest activity for {periodLabel}
              </p>

            </div>

            <span className="text-xs text-slate-500">
              {selectedTransactions.length} transactions
            </span>

          </div>

        </div>

        <div>

          {recentTransactions.length === 0 ? (

            <div className="p-8 text-center">

              <p className="text-sm text-slate-400">
                No transactions for this period.
              </p>

            </div>

          ) : (

            recentTransactions.map((transaction) => {

              const isIncome =
                String(transaction.type).toUpperCase() ===
                "INCOME";

              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-4 last:border-b-0"
                >

                  {/* LEFT */}

                  <div className="flex items-center gap-3">

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isIncome
                          ? "bg-emerald-950/60 text-emerald-400"
                          : "bg-red-950/60 text-red-400"
                      }`}
                    >

                      {isIncome ? (
                        <FiArrowUpRight className="text-xl" />
                      ) : (
                        <FiArrowDownRight className="text-xl" />
                      )}

                    </div>

                    <div>

                      <p className="text-sm font-semibold text-white">
                        {transaction.note ||
                          getCategoryName(
                            transaction.categoryId
                          )}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">

                        {getCategoryName(
                          transaction.categoryId
                        )}

                        {" • "}

                        {transaction.date}

                      </p>

                    </div>

                  </div>

                  {/* RIGHT */}

                  <div className="text-right">

                    <p
                      className={`text-sm font-semibold ${
                        isIncome
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >

                      {isIncome ? "+" : "-"}

                      {formatCurrency(
                        transaction.amount
                      )}

                    </p>

                    <p className="mt-1 text-[10px] uppercase text-slate-600">
                      {transaction.type}
                    </p>

                  </div>

                </div>
              );
            })

          )}

        </div>

      </div>

      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading && (
        <div className="fixed bottom-5 right-5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs text-slate-300 shadow-lg">
          Updating dashboard...
        </div>
      )}

    </div>
  );
}

export default Dashboard;