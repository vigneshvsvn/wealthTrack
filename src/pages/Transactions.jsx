import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import TransactionForm from "../components/transactions/TransactionForm";
import FilterBar from "../components/transactions/FilterBar";

import {
  fetchTransactions,
  removeTransaction,
} from "../features/transactions/transactionSlice";

import { FiArrowUpRight, FiArrowDownRight, FiEdit2, FiTrash2 } from "react-icons/fi";

import { getCategories } from "../features/transactions/categoryService";

function Transactions() {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const {
    items: transactions,
    loading,
    error,
  } = useSelector((state) => state.transactions);

  const [editingTransaction, setEditingTransaction] =
    useState(null);

  const [deletingTransaction, setDeletingTransaction] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [filters, setFilters] = useState({
    search: "",
    type: "ALL",
    categoryId: "ALL",
    fromDate: "",
    toDate: "",
    sort: "DATE_DESC",
  });

  const [categories, setCategories] = useState([]);

  const handleFilterChange = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      type: "ALL",
      categoryId: "ALL",
      fromDate: "",
      toDate: "",
      sort: "DATE_DESC",
    });
  };

  const handleDelete = async () => {
    if (!deletingTransaction) {
      return;
    }

    try {
      setDeleteLoading(true);

      await dispatch(
        removeTransaction(deletingTransaction.id)
      ).unwrap();

      setDeletingTransaction(null);
    } catch (error) {
      console.error("Delete transaction error:", error);
    } finally {
      setDeleteLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchTransactions(user.id));
    }
  }, [dispatch, user?.id]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Unable to load categories:", error);
      }
    };

    loadCategories();
  }, []);

  const categoryMap = useMemo(() => {
    return categories.reduce((map, category) => {
      map[category.id] = category.name;
      return map;
    }, {});
  }, [categories]);

  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // Search
    if (filters.search.trim()) {
      const searchTerm = filters.search
        .trim()
        .toLowerCase();

      result = result.filter((transaction) => {
        const categoryName =
          categoryMap[transaction.categoryId] || "";

        return [
          transaction.note,
          categoryName,
          transaction.type,
          transaction.date,
        ]
          .filter(Boolean)
          .some((value) =>
            value.toString().toLowerCase().includes(searchTerm)
          );
      });
    }

    // Type
    if (filters.type !== "ALL") {
      result = result.filter(
        (transaction) =>
          transaction.type === filters.type
      );
    }

    // Category
    if (filters.categoryId !== "ALL") {
      result = result.filter(
        (transaction) =>
          transaction.categoryId === filters.categoryId
      );
    }

    // From date
    if (filters.fromDate) {
      result = result.filter(
        (transaction) =>
          transaction.date >= filters.fromDate
      );
    }

    // To date
    if (filters.toDate) {
      result = result.filter(
        (transaction) =>
          transaction.date <= filters.toDate
      );
    }

    // Sort
    result.sort((a, b) => {
      if (filters.sort === "DATE_ASC") {
        return a.date.localeCompare(b.date);
      }

      if (filters.sort === "AMOUNT_DESC") {
        return Number(b.amount) - Number(a.amount);
      }

      if (filters.sort === "AMOUNT_ASC") {
        return Number(a.amount) - Number(b.amount);
      }

      return b.date.localeCompare(a.date);
    });

    return result;
  }, [transactions, filters, categoryMap]);

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-white">
          Transactions
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Track your income, expenses, and savings and stay in control
          of your money.
        </p>
      </div>

      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onClear={clearFilters}
      />

      <div className="grid gap-6 xl:grid-cols-3">

        <div className="xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div>
                <h2 className="font-semibold text-white">
                  All Transactions
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredTransactions.length} of {transactions.length} transactions
                </p>
              </div>
            </div>

            {loading && (
              <div className="flex min-h-[250px] items-center justify-center">
                <p className="text-slate-400">
                  Loading transactions...
                </p>
              </div>
            )}

            {!loading && error && (
              <div className="m-6 rounded-xl border border-red-800 bg-red-950/40 p-5 text-red-300">
                {error}
              </div>
            )}

            {!loading &&
              !error &&
              transactions.length === 0 && (
                <div className="flex min-h-[250px] items-center justify-center text-slate-500">
                  No transactions found.
                </div>
              )}

            {!loading &&
              !error &&
              transactions.length > 0 && (
                <div className="divide-y divide-slate-800">

                  {filteredTransactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-800/40"
                    >

                      <div className="flex min-w-0 items-center gap-4">

                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${transaction.type === "INCOME"
                            ? "bg-emerald-950/60 text-emerald-400"
                            : transaction.type === "SAVINGS"
                              ? "bg-blue-950/60 text-blue-400"
                              : "bg-red-950/60 text-red-400"
                            }`}
                        >
                          {transaction.type === "INCOME" ? (
                            <FiArrowUpRight className="text-xl" />
                          ) : (
                            <FiArrowDownRight className="text-xl" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">
                            {transaction.note ||
                              transaction.categoryId}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {categoryMap[transaction.categoryId] || "Unknown Category"} •{" "}
                            {transaction.date}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-4">

                        <div className="text-right">
                          <p
                            className={`font-semibold ${transaction.type === "INCOME"
                              ? "text-emerald-400"
                              : transaction.type === "SAVINGS"
                                ? "text-blue-400"
                                : "text-red-400"
                              }`}
                          >
                            {transaction.type === "INCOME"
                              ? "+"
                              : "-"}
                            ₹
                            {Number(
                              transaction.amount
                            ).toLocaleString("en-IN")}
                          </p>

                          <p className="mt-1 text-xs text-slate-600">
                            {transaction.type}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">

                          <button
                            type="button"
                            onClick={() => setEditingTransaction(transaction)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                            title="Edit transaction"
                          >
                            <FiEdit2 className="text-lg" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingTransaction(transaction)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-950/40 hover:text-red-400"
                            title="Delete transaction"
                          >
                            <FiTrash2 className="text-lg" />
                          </button>

                        </div>

                      </div>
                    </div>
                  ))}

                </div>
              )}
          </div>
        </div>

        <div>
          <TransactionForm
            key={editingTransaction?.id || "new"}
            transaction={editingTransaction}
            onSuccess={() =>
              setEditingTransaction(null)
            }
            onCancel={() =>
              setEditingTransaction(null)
            }
          />
        </div>

      </div>
      {deletingTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">

          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">

            <h2 className="text-lg font-semibold text-white">
              Delete Transaction?
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Are you sure you want to delete this transaction?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() => setDeletingTransaction(null)}
                disabled={deleteLoading}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteLoading}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;