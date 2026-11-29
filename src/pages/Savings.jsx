import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiEdit2, FiPlus, FiTarget, FiTrash2 } from "react-icons/fi";

import { fetchTransactions } from "../features/transactions/transactionSlice";
import {
  createSavingsGoal,
  deleteSavingsGoal,
  getSavingsGoals,
  updateSavingsGoal,
} from "../features/savings/savingsService";

const EMPTY_ARRAY = [];
const emptyForm = { name: "", targetAmount: "", targetDate: "" };

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "No target date";

function Savings() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const transactions = useSelector(
    (state) => state.transactions?.items ?? EMPTY_ARRAY,
  );
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingGoal, setEditingGoal] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    dispatch(fetchTransactions());
    const loadGoals = async () => {
      try {
        setLoading(true);
        setError("");
        setGoals(await getSavingsGoals());
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            requestError.message ||
            "Unable to load savings goals.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadGoals();
  }, [dispatch, user?.id]);

  const savingsTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.type === "SAVINGS"),
    [transactions],
  );
  const savedFromTransactions = useMemo(
    () =>
      savingsTransactions.reduce(
        (total, transaction) => total + Number(transaction.amount || 0),
        0,
      ),
    [savingsTransactions],
  );
  const goalTotal = useMemo(
    () =>
      goals.reduce(
        (total, goal) => total + Number(goal.targetAmount || 0),
        0,
      ),
    [goals],
  );
  const goalSaved = useMemo(
    () =>
      goals.reduce(
        (total, goal) => total + Number(goal.savedAmount || 0),
        0,
      ),
    [goals],
  );

  const openCreateForm = () => {
    setEditingGoal(null);
    setFormData(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (goal) => {
    setEditingGoal(goal);
    setFormData({
      name: goal.name || "",
      targetAmount: goal.targetAmount || "",
      targetDate: goal.targetDate ? String(goal.targetDate).slice(0, 10) : "",
    });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingGoal(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const goalName = formData.name.trim();
    const targetAmount = Number(formData.targetAmount);

    if (!goalName || !formData.targetDate || !Number.isFinite(targetAmount) || targetAmount < 1) {
      setError("Enter a goal name, a target amount of at least 1, and a target date.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const payload = {
        name: goalName,
        targetAmount,
        targetDate: formData.targetDate,
      };
      const savedGoal = editingGoal
        ? await updateSavingsGoal(editingGoal.id, payload)
        : await createSavingsGoal(payload);

      setGoals((current) =>
        editingGoal
          ? current.map((goal) => (goal.id === savedGoal.id ? savedGoal : goal))
          : [...current, savedGoal],
      );
      setShowForm(false);
      setEditingGoal(null);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to save this goal.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (goal) => {
    if (!window.confirm(`Delete "${goal.name}"?`)) return;

    try {
      setError("");
      await deleteSavingsGoal(goal.id);
      setGoals((current) => current.filter((item) => item.id !== goal.id));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to delete this goal.",
      );
    }
  };

  return (
    <div className="space-y-6 text-white">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Savings</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track savings activity and manage your financial goals.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <FiPlus /> Add goal
        </button>
      </header>

      {error && (
        <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Savings transactions" value={formatCurrency(savedFromTransactions)} />
        <SummaryCard label="Goals target" value={formatCurrency(goalTotal)} />
        <SummaryCard label="Saved toward goals" value={formatCurrency(goalSaved)} />
      </div>

      <div className="rounded-xl border border-blue-900/70 bg-blue-950/30 p-4 text-sm text-blue-200">
        Record a transaction with type <strong>Savings</strong> and optionally select a goal from the{" "}
        <Link className="font-semibold underline" to="/transactions">
          Transactions page
        </Link>
        . Linked savings transactions automatically update the selected goal.
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="font-semibold">Savings goals</h2>
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading goals...</div>
        ) : goals.length === 0 ? (
          <div className="p-10 text-center">
            <FiTarget className="mx-auto mb-3 text-3xl text-slate-500" />
            <p className="font-medium">No savings goals yet</p>
            <p className="mt-1 text-sm text-slate-500">Create a goal to start tracking a target.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {goals.map((goal) => {
              const target = Number(goal.targetAmount) || 0;
              const current = Number(goal.savedAmount) || 0;
              const progress = target > 0 ? Math.min((current / target) * 100, 100) : 0;

              return (
                <article key={goal.id} className="space-y-3 px-5 py-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{goal.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Target date: {formatDate(goal.targetDate)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(goal)}
                        aria-label={`Edit ${goal.name}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(goal)}
                        aria-label={`Delete ${goal.name}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-950/40 hover:text-red-400"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">
                      {formatCurrency(current)} saved
                    </span>
                    <span>{formatCurrency(target)} target</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-right text-xs text-slate-500">{progress.toFixed(0)}%</p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
        <h2 className="font-semibold">Recent savings activity</h2>
        {savingsTransactions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No savings transactions recorded yet.</p>
        ) : (
          <div className="mt-3 divide-y divide-slate-800">
            {savingsTransactions.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex justify-between gap-4 py-3 text-sm">
                <div>
                  <p>{transaction.note || transaction.category?.name || "Savings"}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatDate(transaction.date)}</p>
                </div>
                <span className="font-semibold text-emerald-400">
                  {formatCurrency(transaction.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <h2 className="text-lg font-semibold">
              {editingGoal ? "Edit savings goal" : "Create savings goal"}
            </h2>
            <label className="block text-sm text-slate-300">
              Goal name
              <input
                required
                minLength={2}
                value={formData.name}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, name: event.target.value }))
                }
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Target amount
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={formData.targetAmount}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    targetAmount: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Target date
              <input
                required
                type="date"
                value={formData.targetDate}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    targetDate: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white"
              />
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50"
              >
                {saving ? "Saving..." : editingGoal ? "Update goal" : "Create goal"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

export default Savings;
