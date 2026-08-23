import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCalendar,
  FiTrendingUp,
  FiTrendingDown,
  FiTarget,
  FiCheckCircle,
  FiActivity,
  FiX,
} from "react-icons/fi";

import {
  fetchBudgets,
  createBudget,
  updateBudget,
  removeBudget,
  clearBudgetError,
} from "../features/budgets/budgetSlice";

import { fetchTransactions } from "../features/transactions/transactionSlice";

import { getCategories } from "../features/transactions/categoryService";

function Budgets() {
  const dispatch = useDispatch();

  // --------------------------------------------------
  // AUTH
  // --------------------------------------------------

  const user = useSelector((state) => state.auth.user);

  // --------------------------------------------------
  // BUDGET STATE
  // --------------------------------------------------

  const budgets = useSelector(
    (state) => state.budgets?.budgets ?? []
  );

  const budgetLoading = useSelector(
    (state) => state.budgets?.loading ?? false
  );

  const budgetOperationLoading = useSelector(
    (state) => state.budgets?.operationLoading ?? false
  );

  const budgetError = useSelector(
    (state) => state.budgets?.error ?? null
  );

  // --------------------------------------------------
  // TRANSACTION STATE
  // --------------------------------------------------

  const transactions = useSelector(
    (state) => state.transactions?.items ?? []
  );

  const transactionLoading = useSelector(
    (state) => state.transactions?.loading ?? false
  );

  // --------------------------------------------------
  // LOCAL STATE
  // --------------------------------------------------

  const [categories, setCategories] = useState([]);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  const [showForm, setShowForm] = useState(false);

  const [editingBudget, setEditingBudget] = useState(null);

  const [formData, setFormData] = useState({
    categoryId: "",
    month: "",
    limit: "",
  });

  const [formError, setFormError] = useState("");

  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  useEffect(() => {
    if (!user?.id) return;

    dispatch(fetchBudgets(user.id));
    dispatch(fetchTransactions(user.id));
  }, [dispatch, user?.id]);

  useEffect(() => {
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
  }, []);

  // --------------------------------------------------
  // CATEGORY MAP
  // --------------------------------------------------

  const categoryMap = useMemo(() => {
    return categories.reduce((map, category) => {
      map[category.id] = category;
      return map;
    }, {});
  }, [categories]);

  // --------------------------------------------------
  // MONTH OPTIONS
  // --------------------------------------------------

  const monthOptions = useMemo(() => {
    const months = new Set();

    budgets.forEach((budget) => {
      if (budget.month) {
        months.add(budget.month);
      }
    });

    const now = new Date();

    // Current month
    months.add(
      `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}`
    );

    // Previous 11 months
    for (let i = 1; i <= 11; i++) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      months.add(
        `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`
      );
    }

    return Array.from(months).sort().reverse();
  }, [budgets]);

  // --------------------------------------------------
  // FORMAT MONTH
  // --------------------------------------------------

  const formatMonth = (month) => {
    if (!month) return "";

    const [year, monthNumber] = month.split("-");

    const date = new Date(
      Number(year),
      Number(monthNumber) - 1,
      1
    );

    return date.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  };

  // --------------------------------------------------
  // FORMAT CURRENCY
  // --------------------------------------------------

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  };

  // --------------------------------------------------
  // SELECTED MONTH BUDGETS
  // --------------------------------------------------

  const selectedMonthBudgets = useMemo(() => {
    return budgets
      .filter((budget) => budget.month === selectedMonth)
      .sort((a, b) => {
        const categoryA =
          categoryMap[a.categoryId]?.name || "Unknown";

        const categoryB =
          categoryMap[b.categoryId]?.name || "Unknown";

        return categoryA.localeCompare(categoryB);
      });
  }, [budgets, selectedMonth, categoryMap]);

  // --------------------------------------------------
  // SELECTED MONTH TRANSACTIONS
  // --------------------------------------------------

  const selectedMonthTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      if (!transaction.date) return false;

      return transaction.date.slice(0, 7) === selectedMonth;
    });
  }, [transactions, selectedMonth]);

  // --------------------------------------------------
  // MONTHLY INCOME
  // --------------------------------------------------

  const monthlyIncome = useMemo(() => {
    return selectedMonthTransactions
      .filter(
        (transaction) => transaction.type === "INCOME"
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0
      );
  }, [selectedMonthTransactions]);

  // --------------------------------------------------
  // ACTUAL SPENT
  // --------------------------------------------------

  const actualSpent = useMemo(() => {
    return selectedMonthTransactions
      .filter(
        (transaction) => transaction.type === "EXPENSE"
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0
      );
  }, [selectedMonthTransactions]);

  // --------------------------------------------------
  // TOTAL BUDGET
  // --------------------------------------------------

  const totalBudget = useMemo(() => {
    return selectedMonthBudgets.reduce(
      (total, budget) =>
        total + Number(budget.limit || 0),
      0
    );
  }, [selectedMonthBudgets]);

  // --------------------------------------------------
  // BUDGET REMAINING
  // --------------------------------------------------

  const budgetRemaining = totalBudget - actualSpent;

  // --------------------------------------------------
  // INCOME AFTER SPENDING
  // --------------------------------------------------

  const incomeAfterSpending =
    monthlyIncome - actualSpent;

  // --------------------------------------------------
  // GET CATEGORY SPENT
  // --------------------------------------------------

  const getSpentAmount = (categoryId) => {
    return selectedMonthTransactions
      .filter(
        (transaction) =>
          transaction.type === "EXPENSE" &&
          transaction.categoryId === categoryId
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0
      );
  };

  // --------------------------------------------------
  // OPEN ADD FORM
  // --------------------------------------------------

  const handleAddBudget = () => {
    dispatch(clearBudgetError());

    setEditingBudget(null);

    setFormError("");

    setFormData({
      categoryId: "",
      month: selectedMonth,
      limit: "",
    });

    setShowForm(true);
  };

  // --------------------------------------------------
  // OPEN EDIT FORM
  // --------------------------------------------------

  const handleEditBudget = (budget) => {
    dispatch(clearBudgetError());

    setEditingBudget(budget);

    setFormError("");

    setFormData({
      categoryId: budget.categoryId || "",
      month: budget.month || selectedMonth,
      limit: budget.limit ?? "",
    });

    setShowForm(true);
  };

  // --------------------------------------------------
  // CLOSE FORM
  // --------------------------------------------------

  const handleCloseForm = () => {
    if (budgetOperationLoading) return;

    setShowForm(false);
    setEditingBudget(null);
    setFormError("");
  };

  // --------------------------------------------------
  // FORM CHANGE
  // --------------------------------------------------

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // --------------------------------------------------
  // SUBMIT BUDGET
  // --------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");

    if (!formData.categoryId) {
      setFormError("Please select a category.");
      return;
    }

    if (!formData.month) {
      setFormError("Please select a month.");
      return;
    }

    const limit = Number(formData.limit);

    if (!limit || limit <= 0) {
      setFormError(
        "Budget limit must be greater than ₹0."
      );
      return;
    }

    // Prevent duplicate category/month budgets
    const duplicateBudget = budgets.find(
      (budget) =>
        budget.categoryId === formData.categoryId &&
        budget.month === formData.month &&
        budget.id !== editingBudget?.id
    );

    if (duplicateBudget) {
      setFormError(
        "A budget already exists for this category and month."
      );
      return;
    }

    const budgetData = {
      userId: user.id,
      categoryId: formData.categoryId,
      month: formData.month,
      limit,
    };

    try {
      if (editingBudget) {
        await dispatch(
          updateBudget({
            budgetId: editingBudget.id,
            budgetData,
          })
        ).unwrap();
      } else {
        await dispatch(
          createBudget(budgetData)
        ).unwrap();
      }

      setShowForm(false);
      setEditingBudget(null);

      setFormData({
        categoryId: "",
        month: selectedMonth,
        limit: "",
      });
    } catch (error) {
      setFormError(
        typeof error === "string"
          ? error
          : "Unable to save budget."
      );
    }
  };

  // --------------------------------------------------
  // DELETE BUDGET
  // --------------------------------------------------

  const handleDelete = async (budget) => {
    const categoryName =
      categoryMap[budget.categoryId]?.name ||
      "this category";

    const confirmed = window.confirm(
      `Delete ${categoryName} budget for ${formatMonth(
        budget.month
      )}?`
    );

    if (!confirmed) return;

    try {
      await dispatch(
        removeBudget(budget.id)
      ).unwrap();
    } catch (error) {
      console.error("Unable to delete budget:", error);
    }
  };

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  const pageLoading =
    budgetLoading || transactionLoading;

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="min-h-full text-white">
      {/* ------------------------------------------- */}
      {/* HEADER */}
      {/* ------------------------------------------- */}

      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Budgets
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Manage your monthly spending limits.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddBudget}
          className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-emerald-400"
        >
          <FiPlus />
          Add Budget
        </button>
      </div>

      {/* ------------------------------------------- */}
      {/* MONTH FILTER */}
      {/* ------------------------------------------- */}

      <div className="mb-5 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-950/60 text-emerald-400">
            <FiCalendar className="text-lg" />
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Selected Month
            </p>

            <p className="text-sm font-semibold text-white">
              {formatMonth(selectedMonth)}
            </p>
          </div>
        </div>

        <select
          value={selectedMonth}
          onChange={(event) =>
            setSelectedMonth(event.target.value)
          }
          className="w-48 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-white outline-none focus:border-emerald-500"
        >
          {monthOptions.map((month) => (
            <option key={month} value={month}>
              {formatMonth(month)}
            </option>
          ))}
        </select>
      </div>

      {/* ------------------------------------------- */}
      {/* ERROR */}
      {/* ------------------------------------------- */}

      {budgetError && (
        <div className="mb-5 flex items-center justify-between rounded-lg border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-400">
          <span>{budgetError}</span>

          <button
            type="button"
            onClick={() => dispatch(clearBudgetError())}
            className="text-red-400 hover:text-red-300"
          >
            <FiX />
          </button>
        </div>
      )}

      {/* ------------------------------------------- */}
      {/* SUMMARY CARDS */}
      {/* ------------------------------------------- */}

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {/* Monthly Income */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-400">
                Monthly Income
              </p>

              <p className="mt-3 text-xl font-bold text-emerald-400">
                {formatCurrency(monthlyIncome)}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-950/60 text-emerald-400">
              <FiTrendingUp className="text-lg" />
            </div>
          </div>
        </div>

        {/* Total Budget */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-400">
                Total Budget
              </p>

              <p className="mt-3 text-xl font-bold text-white">
                {formatCurrency(totalBudget)}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
              <FiTarget className="text-lg" />
            </div>
          </div>
        </div>

        {/* Actual Spent */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-400">
                Actual Spent
              </p>

              <p className="mt-3 text-xl font-bold text-red-400">
                {formatCurrency(actualSpent)}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-950/60 text-red-400">
              <FiTrendingDown className="text-lg" />
            </div>
          </div>
        </div>

        {/* Budget Remaining */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-400">
                Budget Remaining
              </p>

              <p
                className={`mt-3 text-xl font-bold ${
                  budgetRemaining >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {formatCurrency(budgetRemaining)}
              </p>
            </div>

            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                budgetRemaining >= 0
                  ? "bg-emerald-950/60 text-emerald-400"
                  : "bg-red-950/60 text-red-400"
              }`}
            >
              <FiCheckCircle className="text-lg" />
            </div>
          </div>
        </div>

        {/* Income After Spending */}

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-400">
                Income After Spending
              </p>

              <p
                className={`mt-3 text-xl font-bold ${
                  incomeAfterSpending >= 0
                    ? "text-blue-400"
                    : "text-red-400"
                }`}
              >
                {formatCurrency(incomeAfterSpending)}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-950/60 text-blue-400">
              <FiActivity className="text-lg" />
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------- */}
      {/* BUDGET LIST */}
      {/* ------------------------------------------- */}

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80">
        {/* List Header */}

        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="text-base font-semibold">
            {formatMonth(selectedMonth)} Budgets
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {selectedMonthBudgets.length}{" "}
            {selectedMonthBudgets.length === 1
              ? "budget"
              : "budgets"}
          </p>
        </div>

        {/* Loading */}

        {pageLoading && (
          <div className="px-5 py-8 text-center text-sm text-slate-400">
            Loading budget information...
          </div>
        )}

        {/* Empty */}

        {!pageLoading &&
          selectedMonthBudgets.length === 0 && (
            <div className="px-5 py-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-500">
                <FiTarget className="text-xl" />
              </div>

              <h3 className="font-medium text-white">
                No budgets for{" "}
                {formatMonth(selectedMonth)}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Create a budget to start tracking your
                spending for this month.
              </p>

              <button
                type="button"
                onClick={handleAddBudget}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400"
              >
                <FiPlus />
                Add Budget
              </button>
            </div>
          )}

        {/* Budget Rows */}

        {!pageLoading &&
          selectedMonthBudgets.map((budget) => {
            const category =
              categoryMap[budget.categoryId];

            const categoryName =
              category?.name || "Unknown Category";

            const budgetLimit =
              Number(budget.limit) || 0;

            const spent = getSpentAmount(
              budget.categoryId
            );

            const remaining =
              budgetLimit - spent;

            const percentage =
              budgetLimit > 0
                ? (spent / budgetLimit) * 100
                : 0;

            const progressPercentage = Math.min(
              percentage,
              100
            );

            const isOverBudget =
              spent > budgetLimit;

            return (
              <div
                key={budget.id}
                className="border-b border-slate-800 px-5 py-5 last:border-b-0"
              >
                {/* Top */}

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {categoryName}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatMonth(budget.month)}
                    </p>

                    <p className="mt-4 text-xs text-slate-500">
                      Spent
                    </p>

                    <p
                      className={`mt-1 text-sm font-semibold ${
                        isOverBudget
                          ? "text-red-400"
                          : "text-red-400"
                      }`}
                    >
                      {formatCurrency(spent)}
                    </p>
                  </div>

                  {/* Right side */}

                  <div className="flex items-start gap-4">
                    <div className="text-right">
                      <p className="text-xs text-slate-500">
                        Budget
                      </p>

                      <p className="mt-1 text-sm font-semibold text-white">
                        {formatCurrency(budgetLimit)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleEditBudget(budget)
                        }
                        className="text-slate-400 transition hover:text-emerald-400"
                        title="Edit budget"
                      >
                        <FiEdit2 />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(budget)
                        }
                        className="text-slate-400 transition hover:text-red-400"
                        title="Delete budget"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Progress */}

                <div className="mt-4">
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOverBudget
                          ? "bg-red-500"
                          : "bg-emerald-500"
                      }`}
                      style={{
                        width: `${progressPercentage}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {Math.round(percentage)}% used
                    </span>

                    <span
                      className={
                        remaining >= 0
                          ? "text-emerald-400"
                          : "text-red-400"
                      }
                    >
                      {remaining >= 0
                        ? `${formatCurrency(
                            remaining
                          )} remaining`
                        : `${formatCurrency(
                            Math.abs(remaining)
                          )} over budget`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* ------------------------------------------- */}
      {/* ADD / EDIT MODAL */}
      {/* ------------------------------------------- */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
            {/* Modal Header */}

            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {editingBudget
                    ? "Edit Budget"
                    : "Add Budget"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Set a monthly spending limit for a
                  category.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                className="text-slate-400 hover:text-white"
              >
                <FiX className="text-xl" />
              </button>
            </div>

            {/* Form */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-5"
            >
              {/* Error */}

              {formError && (
                <div className="rounded-lg border border-red-900/60 bg-red-950/30 px-3 py-2 text-sm text-red-400">
                  {formError}
                </div>
              )}

              {/* Category */}

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Category
                </label>

                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleFormChange}
                  disabled={Boolean(editingBudget)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <option value="">
                    Select category
                  </option>

                  {categories
                    .filter(
                      (category) =>
                        category.type === "EXPENSE" ||
                        !category.type
                    )
                    .map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Month */}

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Month
                </label>

                <input
                  type="month"
                  name="month"
                  value={formData.month}
                  onChange={handleFormChange}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              {/* Limit */}

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Monthly Budget Limit
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    ₹
                  </span>

                  <input
                    type="number"
                    name="limit"
                    value={formData.limit}
                    onChange={handleFormChange}
                    min="1"
                    step="1"
                    placeholder="Enter budget limit"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-8 pr-3 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Buttons */}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={budgetOperationLoading}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={budgetOperationLoading}
                  className="flex min-w-32 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-medium text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {budgetOperationLoading
                    ? "Saving..."
                    : editingBudget
                    ? "Update Budget"
                    : "Add Budget"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Budgets;