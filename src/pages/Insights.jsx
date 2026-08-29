import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiAlertTriangle,
  FiArrowDownRight,
  FiArrowUpRight,
  FiBarChart2,
  FiCalendar,
  FiCheckCircle,
  FiDollarSign,
  FiTarget,
  FiTrendingDown,
  FiTrendingUp,
  FiInfo,
  FiPieChart,
} from "react-icons/fi";

import { fetchTransactions } from "../features/transactions/transactionSlice";
import { fetchBudgets } from "../features/budgets/budgetSlice";
import { getCategories } from "../features/transactions/categoryService";
import AIFinancialAssistant from "../components/ai/AIFinancialAssistant";

const EMPTY_ARRAY = [];

/* ============================================================
   HELPERS
============================================================ */

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatPercent = (value = 0) =>
  `${Number(value || 0).toFixed(1)}%`;

const getCurrentMonth = () => {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
};

const getCurrentYear = () =>
  String(new Date().getFullYear());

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

const getYearKey = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return String(parsed.getFullYear());
};

const formatMonth = (monthKey) => {
  if (!monthKey) return "";

  const [year, month] = monthKey.split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const getPreviousMonth = (monthKey) => {
  const [year, month] = monthKey
    .split("-")
    .map(Number);

  const date = new Date(
    year,
    month - 2,
    1
  );

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
};

const getPreviousYear = (year) => {
  return String(Number(year) - 1);
};

const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), max);

/* ============================================================
   COMPONENT
============================================================ */

const Insights = () => {
  const dispatch = useDispatch();

  /* ==========================================================
     AUTH
  ========================================================== */

  const user = useSelector(
    (state) => state.auth?.user
  );

  const userId =
    user?.id ||
    user?.userId ||
    "USR001";

  /* ==========================================================
     REDUX DATA
  ========================================================== */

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

  /* ==========================================================
     LOCAL DATA
  ========================================================== */

  const [categories, setCategories] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* ==========================================================
     PERIOD
  ========================================================== */

  const [viewMode, setViewMode] =
    useState("monthly");

  const [selectedMonth, setSelectedMonth] =
    useState(getCurrentMonth());

  const [selectedYear, setSelectedYear] =
    useState(getCurrentYear());

  /* ==========================================================
     LOAD DATA
  ========================================================== */

  useEffect(() => {
    const loadInsightsData =
      async () => {
        try {
          setLoading(true);
          setError("");

          const categoriesData =
            await getCategories();

          setCategories(
            Array.isArray(
              categoriesData
            )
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
            "Insights data loading failed:",
            err
          );

          setError(
            err?.response?.data
              ?.message ||
              err?.message ||
              "Unable to load insights."
          );
        } finally {
          setLoading(false);
        }
      };

    loadInsightsData();
  }, [dispatch, userId]);

  /* ==========================================================
     PERIOD HELPERS
  ========================================================== */

  const periodLabel =
    viewMode === "monthly"
      ? formatMonth(selectedMonth)
      : selectedYear;

  const isInSelectedPeriod = (
    date
  ) => {
    if (viewMode === "monthly") {
      return (
        getMonthKey(date) ===
        selectedMonth
      );
    }

    return (
      getYearKey(date) ===
      selectedYear
    );
  };

  /* ==========================================================
     SELECTED TRANSACTIONS
  ========================================================== */

  const selectedTransactions =
    useMemo(() => {
      return transactions.filter(
        (transaction) =>
          String(
            transaction.userId
          ) === String(userId) &&
          isInSelectedPeriod(
            transaction.date
          )
      );
    }, [
      transactions,
      userId,
      viewMode,
      selectedMonth,
      selectedYear,
    ]);

  /* ==========================================================
     PREVIOUS PERIOD TRANSACTIONS
  ========================================================== */

  const previousMonth =
    viewMode === "monthly"
      ? getPreviousMonth(
          selectedMonth
        )
      : null;

  const previousYear =
    viewMode === "yearly"
      ? getPreviousYear(
          selectedYear
        )
      : null;

  const previousTransactions =
    useMemo(() => {
      return transactions.filter(
        (transaction) => {
          if (
            String(
              transaction.userId
            ) !== String(userId)
          ) {
            return false;
          }

          if (
            viewMode ===
            "monthly"
          ) {
            return (
              getMonthKey(
                transaction.date
              ) ===
              previousMonth
            );
          }

          return (
            getYearKey(
              transaction.date
            ) === previousYear
          );
        }
      );
    }, [
      transactions,
      userId,
      viewMode,
      previousMonth,
      previousYear,
    ]);

  /* ==========================================================
     BASIC METRICS
  ========================================================== */

  const income = useMemo(
    () =>
      selectedTransactions
        .filter(
          (transaction) =>
            transaction.type ===
            "INCOME"
        )
        .reduce(
          (sum, transaction) =>
            sum +
            Number(
              transaction.amount || 0
            ),
          0
        ),
    [selectedTransactions]
  );

  const expenses = useMemo(
    () =>
      selectedTransactions
        .filter(
          (transaction) =>
            transaction.type ===
            "EXPENSE"
        )
        .reduce(
          (sum, transaction) =>
            sum +
            Number(
              transaction.amount || 0
            ),
          0
        ),
    [selectedTransactions]
  );

  const savings = useMemo(
    () =>
      selectedTransactions
        .filter(
          (transaction) =>
            transaction.type ===
            "SAVINGS"
        )
        .reduce(
          (sum, transaction) =>
            sum +
            Number(
              transaction.amount || 0
            ),
          0
        ),
    [selectedTransactions]
  );

  const netCashFlow =
    income - expenses;

  const remainingAfterSavings =
    income -
    expenses -
    savings;

  const expenseRatio =
    income > 0
      ? (expenses / income) * 100
      : 0;

  const savingsRate =
    income > 0
      ? (savings / income) * 100
      : 0;

  /* ==========================================================
     PREVIOUS METRICS
  ========================================================== */

  const previousIncome =
    useMemo(
      () =>
        previousTransactions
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
          ),
      [previousTransactions]
    );

  const previousExpenses =
    useMemo(
      () =>
        previousTransactions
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
          ),
      [previousTransactions]
    );

  const previousSavings =
    useMemo(
      () =>
        previousTransactions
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
          ),
      [previousTransactions]
    );

  /* ==========================================================
     CHANGE CALCULATION
  ========================================================== */

  const calculateChange = (
    current,
    previous
  ) => {
    if (previous === 0) {
      if (current === 0) {
        return 0;
      }

      return 100;
    }

    return (
      ((current - previous) /
        previous) *
      100
    );
  };

  const incomeChange =
    calculateChange(
      income,
      previousIncome
    );

  const expenseChange =
    calculateChange(
      expenses,
      previousExpenses
    );

  const savingsChange =
    calculateChange(
      savings,
      previousSavings
    );

  /* ==========================================================
     CATEGORY NAME
  ========================================================== */

  const getCategoryName = (
    categoryId
  ) => {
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

  /* ==========================================================
     CATEGORY EXPENSES
  ========================================================== */

  const categoryExpenses =
    useMemo(() => {
      const expenseMap = {};

      selectedTransactions
        .filter(
          (transaction) =>
            transaction.type ===
            "EXPENSE"
        )
        .forEach((transaction) => {
          const categoryId =
            transaction.categoryId ||
            "UNKNOWN";

          expenseMap[
            categoryId
          ] =
            (expenseMap[
              categoryId
            ] || 0) +
            Number(
              transaction.amount || 0
            );
        });

      return Object.entries(
        expenseMap
      )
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
              expenses > 0
                ? (amount /
                    expenses) *
                  100
                : 0,
          })
        )
        .sort(
          (a, b) =>
            b.amount - a.amount
        );
    }, [
      selectedTransactions,
      categories,
      expenses,
    ]);

  /* ==========================================================
     TOP CATEGORY
  ========================================================== */

  const topExpenseCategory =
    categoryExpenses[0] ||
    null;

  /* ==========================================================
     BUDGET FILTER
  ========================================================== */

  const selectedBudgets =
    useMemo(() => {
      if (
        viewMode ===
        "monthly"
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

  /* ==========================================================
     TOTAL BUDGET
  ========================================================== */

  const totalBudget =
    useMemo(() => {
      return selectedBudgets.reduce(
        (sum, budget) =>
          sum +
          Number(
            budget.amount ??
              budget.budgetAmount ??
              budget.limit ??
              0
          ),
        0
      );
    }, [selectedBudgets]);

  /* ==========================================================
     BUDGET BY CATEGORY
  ========================================================== */

  const budgetAnalysis =
    useMemo(() => {
      const expenseMap = {};

      selectedTransactions
        .filter(
          (transaction) =>
            transaction.type ===
            "EXPENSE"
        )
        .forEach(
          (transaction) => {
            const categoryId =
              transaction.categoryId;

            expenseMap[
              categoryId
            ] =
              (expenseMap[
                categoryId
              ] || 0) +
              Number(
                transaction.amount ||
                  0
              );
          }
        );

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
              expenseMap[
                categoryId
              ] || 0
            );

          const utilization =
            limit > 0
              ? (spent / limit) *
                100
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
      selectedTransactions,
      categories,
    ]);

  const totalBudgetSpent =
    budgetAnalysis.reduce(
      (sum, item) =>
        sum + item.spent,
      0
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

  const overBudgetCategories =
    budgetAnalysis.filter(
      (item) =>
        item.spent >
        item.limit
    );

  const nearBudgetCategories =
    budgetAnalysis.filter(
      (item) =>
        item.spent <=
          item.limit &&
        item.utilization >=
          80
    );

  /* ==========================================================
     AI FINANCIAL DATA
  ========================================================== */

  const aiFinancialData = useMemo(() => {
    return {
      userId,
      period: {
        type: viewMode,
        label: periodLabel,
      },
      income: {
        amount: income,
        transactionCount: selectedTransactions.filter(
          (transaction) => transaction.type === "INCOME"
        ).length,
      },
      expenses: {
        amount: expenses,
        transactionCount: selectedTransactions.filter(
          (transaction) => transaction.type === "EXPENSE"
        ).length,
        ratio: expenseRatio,
      },
      savings: {
        amount: savings,
        transactionCount: selectedTransactions.filter(
          (transaction) => transaction.type === "SAVINGS"
        ).length,
        rate: savingsRate,
      },
      cashFlow: {
        net: netCashFlow,
        afterSavings: remainingAfterSavings,
      },
      budget: {
        total: totalBudget,
        spent: totalBudgetSpent,
        remaining: totalBudgetRemaining,
        utilization: budgetUtilization,
      },
      topExpenseCategory: topExpenseCategory
        ? {
            name: topExpenseCategory.name,
            amount: topExpenseCategory.amount,
            percentage: topExpenseCategory.percentage,
          }
        : null,
      budgetWarnings: {
        overBudget: overBudgetCategories.map((item) => ({
          category: item.name,
          budget: item.limit,
          spent: item.spent,
          utilization: item.utilization,
        })),
        nearBudget: nearBudgetCategories.map((item) => ({
          category: item.name,
          budget: item.limit,
          spent: item.spent,
          utilization: item.utilization,
        })),
      },
    };
  }, [
    userId,
    viewMode,
    periodLabel,
    income,
    expenses,
    savings,
    expenseRatio,
    savingsRate,
    netCashFlow,
    remainingAfterSavings,
    totalBudget,
    totalBudgetSpent,
    totalBudgetRemaining,
    budgetUtilization,
    topExpenseCategory,
    overBudgetCategories,
    nearBudgetCategories,
    selectedTransactions,
  ]);

  /* ==========================================================
     LARGEST TRANSACTION
  ========================================================== */

  const largestExpense =
    useMemo(() => {
      return (
        selectedTransactions
          .filter(
            (transaction) =>
              transaction.type ===
              "EXPENSE"
          )
          .sort(
            (a, b) =>
              Number(
                b.amount || 0
              ) -
              Number(
                a.amount || 0
              )
          )[0] || null
      );
    }, [selectedTransactions]);

  /* ==========================================================
     RECENT EXPENSES
  ========================================================== */

  const recentExpenses =
    useMemo(() => {
      return selectedTransactions
        .filter(
          (transaction) =>
            transaction.type ===
            "EXPENSE"
        )
        .sort(
          (a, b) =>
            new Date(b.date) -
            new Date(a.date)
        )
        .slice(0, 5);
    }, [selectedTransactions]);

  /* ==========================================================
     INSIGHTS
  ========================================================== */

  const insights =
    useMemo(() => {
      const result = [];

      /* -------------------------------------------------------
         Expense ratio
      ------------------------------------------------------- */

      if (income > 0) {
        if (
          expenseRatio >=
          60
        ) {
          result.push({
            type: "warning",
            icon: <FiAlertTriangle />,
            title:
              "High expense ratio",
            text: `Your expenses are ${formatPercent(
              expenseRatio
            )} of your income.`,
          });
        } else if (
          expenseRatio <=
          40
        ) {
          result.push({
            type: "success",
            icon: <FiCheckCircle />,
            title:
              "Expenses are under control",
            text: `Only ${formatPercent(
              expenseRatio
            )} of your income went toward expenses.`,
          });
        } else {
          result.push({
            type: "info",
            icon: <FiInfo />,
            title:
              "Expense level is moderate",
            text: `Expenses consumed ${formatPercent(
              expenseRatio
            )} of your income.`,
          });
        }
      }

      /* -------------------------------------------------------
         Savings
      ------------------------------------------------------- */

      if (income > 0) {
        if (
          savingsRate >=
          20
        ) {
          result.push({
            type: "success",
            icon: <FiTrendingUp />,
            title:
              "Healthy savings rate",
            text: `You saved ${formatPercent(
              savingsRate
            )} of your income.`,
          });
        } else if (
          savingsRate ===
          0
        ) {
          result.push({
            type: "warning",
            icon: <FiAlertTriangle />,
            title:
              "No savings recorded",
            text:
              "There are no SAVINGS transactions for this period.",
          });
        } else {
          result.push({
            type: "info",
            icon: <FiTarget />,
            title:
              "Savings opportunity",
            text: `Your current savings rate is ${formatPercent(
              savingsRate
            )}.`,
          });
        }
      }

      /* -------------------------------------------------------
         Budget
      ------------------------------------------------------- */

      if (
        overBudgetCategories.length >
        0
      ) {
        const names =
          overBudgetCategories
            .slice(0, 2)
            .map(
              (item) =>
                item.name
            )
            .join(", ");

        result.push({
          type: "warning",
          icon: <FiAlertTriangle />,
          title:
            "Budget exceeded",
          text: `${names} ${
            overBudgetCategories.length >
            2
              ? "and other categories are"
              : "is"
          } over budget.`,
        });
      } else if (
        nearBudgetCategories.length >
        0
      ) {
        result.push({
          type: "warning",
          icon: <FiInfo />,
          title:
            "Budget approaching limit",
          text: `${nearBudgetCategories.length} ${
            nearBudgetCategories.length ===
            1
              ? "category is"
              : "categories are"
          } above 80% budget usage.`,
        });
      } else if (
        budgetAnalysis.length >
        0
      ) {
        result.push({
          type: "success",
          icon: <FiCheckCircle />,
          title:
            "Budget is under control",
          text:
            "No budget category has crossed the 80% warning level.",
        });
      }

      /* -------------------------------------------------------
         Top category
      ------------------------------------------------------- */

      if (
        topExpenseCategory
      ) {
        result.push({
          type: "info",
          icon: <FiPieChart />,
          title:
            "Highest expense category",
          text: `${topExpenseCategory.name} accounts for ${formatPercent(
            topExpenseCategory.percentage
          )} of your expenses.`,
        });
      }

      /* -------------------------------------------------------
         Expense change
      ------------------------------------------------------- */

      if (
        previousExpenses >
          0 &&
        expenseChange >=
          10
      ) {
        result.push({
          type: "warning",
          icon: <FiTrendingUp />,
          title:
            "Expenses increased",
          text: `Expenses increased ${formatPercent(
            expenseChange
          )} compared with the previous ${
            viewMode ===
            "monthly"
              ? "month"
              : "year"
          }.`,
        });
      } else if (
        previousExpenses >
          0 &&
        expenseChange <=
          -10
      ) {
        result.push({
          type: "success",
          icon: <FiTrendingDown />,
          title:
            "Expenses improved",
          text: `Expenses decreased ${formatPercent(
            Math.abs(
              expenseChange
            )
          )} compared with the previous ${
            viewMode ===
            "monthly"
              ? "month"
              : "year"
          }.`,
        });
      }

      /* -------------------------------------------------------
         Savings change
      ------------------------------------------------------- */

      if (
        previousSavings >
          0 &&
        savingsChange >=
          10
      ) {
        result.push({
          type: "success",
          icon: <FiTrendingUp />,
          title:
            "Savings improved",
          text: `Savings increased ${formatPercent(
            savingsChange
          )} compared with the previous ${
            viewMode ===
            "monthly"
              ? "month"
              : "year"
          }.`,
        });
      }

      /* -------------------------------------------------------
         Cash flow
      ------------------------------------------------------- */

      if (
        netCashFlow < 0
      ) {
        result.push({
          type: "warning",
          icon: <FiAlertTriangle />,
          title:
            "Negative cash flow",
          text:
            "Your expenses are higher than your income for this period.",
        });
      } else {
        result.push({
          type: "success",
          icon: <FiCheckCircle />,
          title:
            "Positive cash flow",
          text: `You have ${formatCurrency(
            netCashFlow
          )} left after expenses.`,
        });
      }

      return result.slice(
        0,
        6
      );
    }, [
      income,
      expenses,
      savings,
      expenseRatio,
      savingsRate,
      overBudgetCategories,
      nearBudgetCategories,
      topExpenseCategory,
      expenseChange,
      savingsChange,
      netCashFlow,
      previousExpenses,
      previousSavings,
      viewMode,
    ]);

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Insights
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Analysing your financial data...
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-400">
          Loading insights...
        </div>
      </div>
    );
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="space-y-6 pb-10">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-white">
            Insights
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Understand what your financial data is telling you.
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
              {monthsForSelect().map(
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
              {yearOptions().map(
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
          SUMMARY
      ====================================================== */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

        <InsightCard
          title="Income"
          value={formatCurrency(
            income
          )}
          icon={
            <FiArrowUpRight />
          }
          valueClass="text-emerald-400"
          iconClass="bg-emerald-950/60 text-emerald-400"
          change={
            previousIncome > 0
              ? incomeChange
              : null
          }
        />

        <InsightCard
          title="Expenses"
          value={formatCurrency(
            expenses
          )}
          icon={
            <FiArrowDownRight />
          }
          valueClass="text-red-400"
          iconClass="bg-red-950/60 text-red-400"
          change={
            previousExpenses > 0
              ? expenseChange
              : null
          }
          changeIsExpense
        />

        <InsightCard
          title="Savings"
          value={formatCurrency(
            savings
          )}
          icon={
            <FiDollarSign />
          }
          valueClass="text-emerald-400"
          iconClass="bg-emerald-950/60 text-emerald-400"
          change={
            previousSavings > 0
              ? savingsChange
              : null
          }
        />

        <InsightCard
          title="Savings Rate"
          value={formatPercent(
            savingsRate
          )}
          icon={<FiTarget />}
          valueClass="text-cyan-400"
          iconClass="bg-cyan-950/50 text-cyan-400"
        />

        <InsightCard
          title="Net Cash Flow"
          value={formatCurrency(
            netCashFlow
          )}
          icon={
            netCashFlow >= 0 ? (
              <FiTrendingUp />
            ) : (
              <FiTrendingDown />
            )
          }
          valueClass={
            netCashFlow >= 0
              ? "text-emerald-400"
              : "text-red-400"
          }
          iconClass={
            netCashFlow >= 0
              ? "bg-emerald-950/60 text-emerald-400"
              : "bg-red-950/60 text-red-400"
          }
        />

      </section>

      {/* ======================================================
          PERIOD OVERVIEW
      ====================================================== */}

      <section className="grid gap-4 xl:grid-cols-3">

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 xl:col-span-2">

          <div className="flex items-start justify-between">

            <div>
              <h2 className="font-semibold text-white">
                Financial Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {periodLabel}
              </p>
            </div>

            <FiBarChart2 className="text-xl text-slate-600" />

          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">

            <OverviewMetric
              label="Income"
              amount={income}
              percentage={100}
              barClass="bg-emerald-500"
            />

            <OverviewMetric
              label="Expenses"
              amount={expenses}
              percentage={clamp(
                expenseRatio,
                0,
                100
              )}
              barClass="bg-red-500"
            />

            <OverviewMetric
              label="Savings"
              amount={savings}
              percentage={clamp(
                savingsRate,
                0,
                100
              )}
              barClass="bg-cyan-500"
            />

          </div>

        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="font-semibold text-white">
                Cash Flow
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                After expenses
              </p>
            </div>

            {netCashFlow >=
            0 ? (
              <FiCheckCircle className="text-xl text-emerald-400" />
            ) : (
              <FiAlertTriangle className="text-xl text-red-400" />
            )}

          </div>

          <div className="mt-5">

            <p className="text-2xl font-bold text-white">
              {formatCurrency(
                netCashFlow
              )}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Income − Expenses
            </p>

          </div>

          <div className="mt-5 space-y-3">

            <div className="flex justify-between text-sm">

              <span className="text-slate-500">
                Income
              </span>

              <span className="text-emerald-400">
                {formatCurrency(
                  income
                )}
              </span>

            </div>

            <div className="flex justify-between text-sm">

              <span className="text-slate-500">
                Expenses
              </span>

              <span className="text-red-400">
                {formatCurrency(
                  expenses
                )}
              </span>

            </div>

            <div className="border-t border-slate-800 pt-3">

              <div className="flex justify-between text-sm">

                <span className="font-medium text-slate-300">
                  Remaining
                </span>

                <span className="font-semibold text-white">
                  {formatCurrency(
                    netCashFlow
                  )}
                </span>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ======================================================
          EXPENSE ANALYSIS + BUDGET
      ====================================================== */}

      <section className="grid gap-4 xl:grid-cols-2">

        {/* EXPENSE BREAKDOWN */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60">

          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

            <div>

              <h2 className="font-semibold text-white">
                Expense Analysis
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Where your money is going
              </p>

            </div>

            <FiPieChart className="text-slate-600" />

          </div>

          {categoryExpenses.length ===
          0 ? (

            <div className="px-6 py-10 text-center text-sm text-slate-500">
              No expenses recorded for this period.
            </div>

          ) : (

            <div className="divide-y divide-slate-800">

              {categoryExpenses
                .slice(0, 6)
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
                            width: `${Math.min(
                              category.percentage,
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

          {topExpenseCategory && (

            <div className="border-t border-slate-800 bg-slate-950/30 px-5 py-4">

              <div className="flex items-start gap-3">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-950/50 text-red-400">
                  <FiTrendingUp />
                </div>

                <div>

                  <p className="text-xs text-slate-500">
                    Highest expense category
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    {topExpenseCategory.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatCurrency(
                      topExpenseCategory.amount
                    )}{" "}
                    ·{" "}
                    {formatPercent(
                      topExpenseCategory.percentage
                    )}{" "}
                    of expenses
                  </p>

                </div>

              </div>

            </div>

          )}

        </div>

        {/* BUDGET HEALTH */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60">

          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

            <div>

              <h2 className="font-semibold text-white">
                Budget Health
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Planned vs actual spending
              </p>

            </div>

            <FiTarget className="text-slate-600" />

          </div>

          <div className="p-5">

            <div className="grid gap-3 sm:grid-cols-3">

              <SmallMetric
                label="Budget"
                value={formatCurrency(
                  totalBudget
                )}
              />

              <SmallMetric
                label="Spent"
                value={formatCurrency(
                  totalBudgetSpent
                )}
                valueClass={
                  totalBudgetSpent >
                  totalBudget &&
                  totalBudget >
                    0
                    ? "text-red-400"
                    : "text-white"
                }
              />

              <SmallMetric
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
                  Overall utilization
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
                .slice(0, 5)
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
          PERIOD COMPARISON
      ====================================================== */}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="border-b border-slate-800 px-5 py-4">

          <h2 className="font-semibold text-white">
            Period Comparison
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Compared with the previous{" "}
            {viewMode ===
            "monthly"
              ? "month"
              : "year"}
          </p>

        </div>

        <div className="grid divide-y divide-slate-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">

          <ComparisonCard
            label="Income"
            current={income}
            previous={
              previousIncome
            }
            change={incomeChange}
            positiveWhen="increase"
          />

          <ComparisonCard
            label="Expenses"
            current={expenses}
            previous={
              previousExpenses
            }
            change={
              expenseChange
            }
            positiveWhen="decrease"
          />

          <ComparisonCard
            label="Savings"
            current={savings}
            previous={
              previousSavings
            }
            change={
              savingsChange
            }
            positiveWhen="increase"
          />

        </div>

      </section>

      {/* ======================================================
          INSIGHTS
      ====================================================== */}

      <section>

        <div className="mb-4">

          <h2 className="text-lg font-semibold text-white">
            What Your Money Is Telling You
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Automatically derived from your transactions and budgets.
          </p>

        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">

          {insights.map(
            (insight, index) => (

              <InsightMessage
                key={`${insight.title}-${index}`}
                insight={
                  insight
                }
              />

            )
          )}

        </div>

      </section>

      {/* ======================================================
          AI FINANCIAL ASSISTANT
      ====================================================== */}

      <AIFinancialAssistant
        financialData={aiFinancialData}
      />

      {/* ======================================================
          LARGEST EXPENSE + RECENT EXPENSES
      ====================================================== */}

      <section className="grid gap-4 xl:grid-cols-2">

        {/* LARGEST EXPENSE */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-950/50 text-red-400">
              <FiArrowDownRight />
            </div>

            <div>

              <p className="text-xs text-slate-500">
                Largest Expense
              </p>

              <p className="mt-1 font-semibold text-white">
                {largestExpense
                  ? formatCurrency(
                      largestExpense.amount
                    )
                  : "No expense"}
              </p>

            </div>

          </div>

          {largestExpense && (

            <div className="mt-5 rounded-xl bg-slate-950/50 p-4">

              <p className="text-sm font-medium text-white">
                {largestExpense.note ||
                  largestExpense.description ||
                  "Expense"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {getCategoryName(
                  largestExpense.categoryId
                )}{" "}
                ·{" "}
                {formatDate(
                  largestExpense.date
                )}
              </p>

            </div>

          )}

        </div>

        {/* RECENT EXPENSES */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60">

          <div className="border-b border-slate-800 px-5 py-4">

            <h2 className="font-semibold text-white">
              Recent Expenses
            </h2>

          </div>

          {recentExpenses.length ===
          0 ? (

            <div className="px-5 py-8 text-center text-sm text-slate-500">
              No expenses for this period.
            </div>

          ) : (

            <div className="divide-y divide-slate-800">

              {recentExpenses.map(
                (transaction) => (

                  <div
                    key={
                      transaction.id
                    }
                    className="flex items-center gap-3 px-5 py-3"
                  >

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-950/50 text-red-400">
                      <FiArrowDownRight />
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="truncate text-sm font-medium text-white">
                        {transaction.note ||
                          transaction.description ||
                          "Expense"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {getCategoryName(
                          transaction.categoryId
                        )}{" "}
                        ·{" "}
                        {formatDate(
                          transaction.date
                        )}
                      </p>

                    </div>

                    <p className="font-semibold text-red-400">
                      -
                      {formatCurrency(
                        transaction.amount
                      )}
                    </p>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      </section>

    </div>
  );
};

/* ============================================================
   SUMMARY CARD
============================================================ */

const InsightCard = ({
  title,
  value,
  icon,
  valueClass,
  iconClass,
  change = null,
  changeIsExpense = false,
}) => {
  let changeClass =
    "text-slate-500";

  if (change !== null) {
    if (
      changeIsExpense
    ) {
      changeClass =
        change > 0
          ? "text-red-400"
          : "text-emerald-400";
    } else {
      changeClass =
        change >= 0
          ? "text-emerald-400"
          : "text-red-400";
    }
  }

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

          {change !== null && (
            <p
              className={`mt-2 text-[11px] font-medium ${changeClass}`}
            >
              {change >= 0
                ? "↑"
                : "↓"}{" "}
              {formatPercent(
                Math.abs(change)
              )}{" "}
              vs previous
            </p>
          )}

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
   OVERVIEW METRIC
============================================================ */

const OverviewMetric = ({
  label,
  amount,
  percentage,
  barClass,
}) => {
  return (
    <div>

      <div className="mb-2 flex items-center justify-between">

        <span className="text-xs text-slate-500">
          {label}
        </span>

        <span className="font-semibold text-white">
          {formatCurrency(
            amount
          )}
        </span>

      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-800">

        <div
          className={`h-full rounded-full ${barClass}`}
          style={{
            width: `${clamp(
              percentage,
              0,
              100
            )}%`,
          }}
        />

      </div>

    </div>
  );
};

/* ============================================================
   SMALL METRIC
============================================================ */

const SmallMetric = ({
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
   COMPARISON CARD
============================================================ */

const ComparisonCard = ({
  label,
  current,
  previous,
  change,
  positiveWhen,
}) => {
  const isPositive =
    positiveWhen ===
    "increase"
      ? change >= 0
      : change <= 0;

  return (
    <div className="p-5">

      <p className="text-xs text-slate-500">
        {label}
      </p>

      <div className="mt-2 flex items-end justify-between gap-3">

        <div>

          <p className="text-lg font-bold text-white">
            {formatCurrency(
              current
            )}
          </p>

          <p className="mt-1 text-[11px] text-slate-600">
            Previous:{" "}
            {formatCurrency(
              previous
            )}
          </p>

        </div>

        <span
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
            isPositive
              ? "bg-emerald-950/60 text-emerald-400"
              : "bg-red-950/50 text-red-400"
          }`}
        >
          {change >= 0
            ? "+"
            : ""}
          {change.toFixed(
            1
          )}
          %
        </span>

      </div>

    </div>
  );
};

/* ============================================================
   INSIGHT MESSAGE
============================================================ */

const InsightMessage = ({
  insight,
}) => {
  const styles = {
    success: {
      container:
        "border-emerald-900/50 bg-emerald-950/20",
      icon:
        "bg-emerald-950/60 text-emerald-400",
      title:
        "text-emerald-300",
    },

    warning: {
      container:
        "border-amber-900/50 bg-amber-950/20",
      icon:
        "bg-amber-950/50 text-amber-400",
      title:
        "text-amber-300",
    },

    info: {
      container:
        "border-slate-800 bg-slate-900/60",
      icon:
        "bg-slate-800 text-slate-300",
      title:
        "text-white",
    },
  };

  const style =
    styles[
      insight.type
    ] || styles.info;

  return (
    <div
      className={`rounded-2xl border p-4 ${style.container}`}
    >

      <div className="flex gap-3">

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
        >
          {insight.icon}
        </div>

        <div>

          <p
            className={`text-sm font-semibold ${style.title}`}
          >
            {insight.title}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            {insight.text}
          </p>

        </div>

      </div>

    </div>
  );
};

/* ============================================================
   MONTH OPTIONS
============================================================ */

const monthsForSelect = () => {
  const currentYear =
    new Date().getFullYear();

  const months = [];

  for (
    let year = currentYear - 5;
    year <= currentYear + 1;
    year++
  ) {
    for (
      let month = 0;
      month < 12;
      month++
    ) {
      const date = new Date(
        year,
        month,
        1
      );

      months.push({
        value: `${year}-${String(
          month + 1
        ).padStart(2, "0")}`,

        label:
          date.toLocaleDateString(
            "en-IN",
            {
              month: "long",
              year: "numeric",
            }
          ),
      });
    }
  }

  return months;
};

/* ============================================================
   YEAR OPTIONS
============================================================ */

const yearOptions = () => {
  const currentYear =
    new Date().getFullYear();

  return Array.from(
    {
      length: 7,
    },
    (_, index) =>
      String(
        currentYear - 5 + index
      )
  );
};

export default Insights;