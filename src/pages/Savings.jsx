import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiArrowUpRight,
  FiCalendar,
  FiCheck,
  FiClock,
  FiDollarSign,
  FiEdit2,
  FiPlus,
  FiTarget,
  FiTrash2,
  FiX,
} from "react-icons/fi";

import {
  addTransaction,
  fetchTransactions,
  removeTransaction,
} from "../features/transactions/transactionSlice";

import {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
  getSavingsContributions,
  createSavingsContribution,
  deleteSavingsContribution,
} from "../features/savings/savingsService";

const EMPTY_ARRAY = [];

const SAVINGS_CATEGORY_ID = "CAT-SAVINGS";

/* ============================================================
   HELPERS
============================================================ */

const formatCurrency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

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

const getToday = () => {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
};

const getCurrentMonth = () => {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
};

const getCurrentYear = () =>
  String(new Date().getFullYear());

const generateId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;

/* ============================================================
   COMPONENT
============================================================ */

function Savings() {
  const dispatch = useDispatch();

  /* ============================================================
     AUTH
  ============================================================ */

  const user = useSelector(
    (state) => state.auth?.user
  );

  const userId =
    user?.id ||
    user?.userId ||
    "USR001";

  /* ============================================================
     TRANSACTIONS

     Transactions = SOURCE OF TRUTH
  ============================================================ */

  const transactions = useSelector(
    (state) =>
      state.transactions?.items ??
      EMPTY_ARRAY
  );

  const transactionLoading = useSelector(
    (state) =>
      state.transactions?.loading ?? false
  );

  const transactionOperationLoading =
    useSelector(
      (state) =>
        state.transactions
          ?.operationLoading ?? false
    );

  /* ============================================================
     LOCAL SAVINGS STATE
  ============================================================ */

  const [savingsGoals, setSavingsGoals] =
    useState([]);

  const [
    savingsContributions,
    setSavingsContributions,
  ] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [operationLoading, setOperationLoading] =
    useState(false);

  const [error, setError] = useState("");

  /* ============================================================
     VIEW
  ============================================================ */

  const [viewMode, setViewMode] =
    useState("monthly");

  const [selectedMonth, setSelectedMonth] =
    useState(getCurrentMonth());

  const [selectedYear, setSelectedYear] =
    useState(getCurrentYear());

  /* ============================================================
     GOAL MODAL
  ============================================================ */

  const [showGoalModal, setShowGoalModal] =
    useState(false);

  const [editingGoal, setEditingGoal] =
    useState(null);

  const [goalForm, setGoalForm] =
    useState({
      name: "",
      targetAmount: "",
      targetDate: "",
      description: "",
    });

  /* ============================================================
     CONTRIBUTION MODAL
  ============================================================ */

  const [
    showContributionModal,
    setShowContributionModal,
  ] = useState(false);

  const [selectedGoal, setSelectedGoal] =
    useState(null);

  const [
    contributionForm,
    setContributionForm,
  ] = useState({
    amount: "",
    date: getToday(),
    note: "",
  });

  /* ============================================================
     HISTORY
  ============================================================ */

  const [expandedGoalId, setExpandedGoalId] =
    useState(null);

  /* ============================================================
     LOAD SAVINGS DATA
  ============================================================ */

  useEffect(() => {
    const loadSavings = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          goalsData,
          contributionsData,
        ] = await Promise.all([
          getSavingsGoals(userId),
          getSavingsContributions(userId),
        ]);

        setSavingsGoals(
          Array.isArray(goalsData)
            ? goalsData
            : []
        );

        setSavingsContributions(
          Array.isArray(
            contributionsData
          )
            ? contributionsData
            : []
        );
      } catch (err) {
        console.error(
          "Unable to load savings:",
          err
        );

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load savings data."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSavings();
  }, [userId]);

  /* ============================================================
     LOAD TRANSACTIONS
  ============================================================ */

  useEffect(() => {
    if (userId) {
      dispatch(
        fetchTransactions(userId)
      );
    }
  }, [dispatch, userId]);

  /* ============================================================
     PERIOD OPTIONS
  ============================================================ */

  const years = useMemo(() => {
    const currentYear =
      new Date().getFullYear();

    return Array.from(
      { length: 7 },
      (_, index) =>
        String(
          currentYear - 5 + index
        )
    );
  }, []);

  const months = useMemo(() => {
    const currentYear =
      new Date().getFullYear();

    return Array.from(
      { length: 12 },
      (_, index) => {
        const value = `${currentYear}-${String(
          index + 1
        ).padStart(2, "0")}`;

        const date = new Date(
          currentYear,
          index,
          1
        );

        return {
          value,
          label:
            date.toLocaleDateString(
              "en-IN",
              {
                month: "long",
                year: "numeric",
              }
            ),
        };
      }
    );
  }, []);

  const selectedPeriodLabel =
    viewMode === "monthly"
      ? months.find(
          (month) =>
            month.value ===
            selectedMonth
        )?.label || selectedMonth
      : selectedYear;

  /* ============================================================
     DATE FILTER
  ============================================================ */

  const isDateInSelectedPeriod = (
    date
  ) => {
    if (!date) return false;

    const dateValue = String(date);

    if (viewMode === "monthly") {
      return dateValue.startsWith(
        selectedMonth
      );
    }

    return dateValue.startsWith(
      selectedYear
    );
  };

  /* ============================================================
     SAVINGS TRANSACTIONS

     Only SAVINGS transactions count as savings.

     {
       type: "SAVINGS",
       amount: 5000,
       categoryId: "CAT-SAVINGS",
       savingsGoalId: "GOAL001"
     }
  ============================================================ */

  const savingsTransactions = useMemo(
    () =>
      transactions.filter(
        (transaction) =>
          String(
            transaction.userId
          ) === String(userId) &&
          transaction.type ===
            "SAVINGS" &&
          transaction.categoryId ===
            SAVINGS_CATEGORY_ID
      ),
    [transactions, userId]
  );

  /* ============================================================
     PERIOD TRANSACTIONS
  ============================================================ */

  const periodTransactions = useMemo(
    () =>
      transactions.filter(
        (transaction) =>
          String(
            transaction.userId
          ) === String(userId) &&
          isDateInSelectedPeriod(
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
     PERIOD INCOME
  ============================================================ */

  const periodIncome = useMemo(
    () =>
      periodTransactions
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
    [periodTransactions]
  );

  /* ============================================================
     PERIOD EXPENSE
  ============================================================ */

  const periodExpense = useMemo(
    () =>
      periodTransactions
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
    [periodTransactions]
  );

  /* ============================================================
     PERIOD SAVINGS
  ============================================================ */

  const periodSavings = useMemo(
    () =>
      periodTransactions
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
    [periodTransactions]
  );

  /* ============================================================
     AVAILABLE AFTER EXPENSES
  ============================================================ */

  const availableAfterExpense =
    Math.max(
      periodIncome -
        periodExpense,
      0
    );

  /* ============================================================
     AVAILABLE AFTER SAVINGS
  ============================================================ */

  const availableAfterSavings =
    Math.max(
      periodIncome -
        periodExpense -
        periodSavings,
      0
    );

  /* ============================================================
     SAVINGS RATE
  ============================================================ */

  const savingsRate =
    periodIncome > 0
      ? (periodSavings /
          periodIncome) *
        100
      : 0;

  /* ============================================================
     GOAL SAVED AMOUNT

     SOURCE OF TRUTH = TRANSACTIONS
  ============================================================ */

  const getGoalSavedAmount = (
    goalId
  ) =>
    savingsTransactions
      .filter(
        (transaction) =>
          String(
            transaction.savingsGoalId
          ) === String(goalId)
      )
      .reduce(
        (sum, transaction) =>
          sum +
          Number(
            transaction.amount || 0
          ),
        0
      );

  /* ============================================================
     GOALS WITH CALCULATED VALUES
  ============================================================ */

  const goalsWithProgress = useMemo(
    () =>
      savingsGoals.map((goal) => {
        const targetAmount =
          Number(
            goal.targetAmount || 0
          );

        const savedAmount =
          getGoalSavedAmount(
            goal.id
          );

        const remainingAmount =
          Math.max(
            targetAmount -
              savedAmount,
            0
          );

        const progress =
          targetAmount > 0
            ? Math.min(
                (savedAmount /
                  targetAmount) *
                  100,
                100
              )
            : 0;

        return {
          ...goal,
          targetAmount,
          savedAmount,
          remainingAmount,
          progress,
        };
      }),
    [
      savingsGoals,
      savingsTransactions,
    ]
  );

  /* ============================================================
     TOTAL GOAL VALUES
  ============================================================ */

  const totalTarget = useMemo(
    () =>
      goalsWithProgress.reduce(
        (sum, goal) =>
          sum +
          Number(
            goal.targetAmount || 0
          ),
        0
      ),
    [goalsWithProgress]
  );

  const totalSaved = useMemo(
    () =>
      goalsWithProgress.reduce(
        (sum, goal) =>
          sum +
          Number(
            goal.savedAmount || 0
          ),
        0
      ),
    [goalsWithProgress]
  );

  const totalRemaining =
    Math.max(
      totalTarget -
        totalSaved,
      0
    );

  const overallProgress =
    totalTarget > 0
      ? Math.min(
          (totalSaved /
            totalTarget) *
            100,
          100
        )
      : 0;

  /* ============================================================
     GOAL FORM
  ============================================================ */

  const openAddGoal = () => {
    setEditingGoal(null);

    setGoalForm({
      name: "",
      targetAmount: "",
      targetDate: "",
      description: "",
    });

    setError("");
    setShowGoalModal(true);
  };

  const openEditGoal = (
    goal
  ) => {
    setEditingGoal(goal);

    setGoalForm({
      name: goal.name || "",
      targetAmount:
        goal.targetAmount || "",
      targetDate:
        goal.targetDate || "",
      description:
        goal.description || "",
    });

    setError("");
    setShowGoalModal(true);
  };

  const closeGoalModal = () => {
    if (savingOperation) return;

    setShowGoalModal(false);
    setEditingGoal(null);
  };

  const handleGoalInputChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setGoalForm(
      (current) => ({
        ...current,
        [name]: value,
      })
    );
  };

  /* ============================================================
     CREATE / UPDATE GOAL
  ============================================================ */

  const handleGoalSubmit = async (
    event
  ) => {
    event.preventDefault();

    const name =
      goalForm.name.trim();

    const targetAmount =
      Number(
        goalForm.targetAmount
      );

    if (!name) {
      setError(
        "Please enter a goal name."
      );
      return;
    }

    if (
      !Number.isFinite(
        targetAmount
      ) ||
      targetAmount <= 0
    ) {
      setError(
        "Please enter a valid target amount."
      );
      return;
    }

    try {
      setOperationLoading(
        true
      );
      setError("");

      const payload = {
        userId,
        name,
        targetAmount,
        targetDate:
          goalForm.targetDate ||
          null,
        description:
          goalForm.description.trim(),
      };

      if (editingGoal) {
        const updatedGoal =
          await updateSavingsGoal(
            editingGoal.id,
            payload
          );

        setSavingsGoals(
          (current) =>
            current.map(
              (goal) =>
                goal.id ===
                editingGoal.id
                  ? updatedGoal
                  : goal
            )
        );
      } else {
        const newGoal =
          await createSavingsGoal(
            {
              id: generateId(
                "GOAL"
              ),
              ...payload,
              createdAt:
                new Date().toISOString(),
            }
          );

        setSavingsGoals(
          (current) => [
            ...current,
            newGoal,
          ]
        );
      }

      closeGoalModal();
    } catch (err) {
      console.error(
        "Goal operation failed:",
        err
      );

      setError(
        err?.response?.data
          ?.message ||
          err?.message ||
          "Unable to save savings goal."
      );
    } finally {
      setOperationLoading(
        false
      );
    }
  };

  /* ============================================================
     DELETE GOAL
  ============================================================ */

  const handleDeleteGoal = async (
    goal
  ) => {
    const savedAmount =
      getGoalSavedAmount(
        goal.id
      );

    const confirmed =
      window.confirm(
        savedAmount > 0
          ? `"${goal.name}" has ${formatCurrency(
              savedAmount
            )} saved.\n\nThe goal will be deleted, but existing financial transactions will remain. Continue?`
          : `Delete "${goal.name}"?`
      );

    if (!confirmed) return;

    try {
      setOperationLoading(
        true
      );
      setError("");

      await deleteSavingsGoal(
        goal.id
      );

      setSavingsGoals(
        (current) =>
          current.filter(
            (item) =>
              item.id !==
              goal.id
          )
      );

      if (
        selectedGoal?.id ===
        goal.id
      ) {
        setSelectedGoal(null);
      }

      if (
        expandedGoalId ===
        goal.id
      ) {
        setExpandedGoalId(null);
      }
    } catch (err) {
      console.error(
        "Delete goal failed:",
        err
      );

      setError(
        err?.response?.data
          ?.message ||
          err?.message ||
          "Unable to delete savings goal."
      );
    } finally {
      setOperationLoading(
        false
      );
    }
  };

  /* ============================================================
     CONTRIBUTION MODAL
  ============================================================ */

  const openContributionModal =
    (goal) => {
      setSelectedGoal(goal);

      setContributionForm({
        amount: "",
        date: getToday(),
        note: `Saving for ${goal.name}`,
      });

      setError("");
      setShowContributionModal(
        true
      );
    };

  const closeContributionModal =
    () => {
      if (
        savingOperationLoading
      )
        return;

      setShowContributionModal(
        false
      );

      setSelectedGoal(null);
    };

  const handleContributionInputChange =
    (event) => {
      const {
        name,
        value,
      } = event.target;

      setContributionForm(
        (current) => ({
          ...current,
          [name]: value,
        })
      );
    };

  /* ============================================================
     ADD CONTRIBUTION

     1. Create SAVINGS transaction
     2. Create contribution reference

     Transaction is the SOURCE OF TRUTH.
  ============================================================ */

  const handleContributionSubmit =
    async (event) => {
      event.preventDefault();

      if (!selectedGoal)
        return;

      const amount =
        Number(
          contributionForm.amount
        );

      if (
        !Number.isFinite(
          amount
        ) ||
        amount <= 0
      ) {
        setError(
          "Please enter a valid contribution amount."
        );
        return;
      }

      const currentSaved =
        getGoalSavedAmount(
          selectedGoal.id
        );

      const targetAmount =
        Number(
          selectedGoal.targetAmount ||
            0
        );

      const remaining =
        Math.max(
          targetAmount -
            currentSaved,
          0
        );

      if (
        targetAmount > 0 &&
        amount > remaining
      ) {
        const proceed =
          window.confirm(
            `This contribution exceeds the remaining goal amount of ${formatCurrency(
              remaining
            )}.\n\nDo you want to continue?`
          );

        if (!proceed)
          return;
      }

      try {
        setOperationLoading(
          true
        );
        setError("");

        /* ------------------------------------------------------
           CREATE TRANSACTION
        ------------------------------------------------------ */

        const transactionId =
          generateId("TXN");

        const transactionData =
          {
            id: transactionId,
            userId,
            type: "SAVINGS",
            amount,
            categoryId:
              SAVINGS_CATEGORY_ID,
            savingsGoalId:
              selectedGoal.id,
            date:
              contributionForm.date ||
              getToday(),
            description:
              contributionForm.note.trim() ||
              `Saving for ${selectedGoal.name}`,
            createdAt:
              new Date().toISOString(),
          };

        const transactionResult =
          await dispatch(
            addTransaction(
              transactionData
            )
          ).unwrap();

        /* ------------------------------------------------------
           CREATE REFERENCE RECORD

           If this fails, the transaction still exists and
           remains the financial source of truth.
        ------------------------------------------------------ */

        try {
          const contribution =
            await createSavingsContribution(
              {
                id: generateId(
                  "CONTRIB"
                ),
                userId,
                goalId:
                  selectedGoal.id,
                savingsGoalId:
                  selectedGoal.id,
                transactionId:
                  transactionResult?.id ||
                  transactionId,
                amount,
                date:
                  contributionForm.date ||
                  getToday(),
                note:
                  contributionForm.note.trim(),
                createdAt:
                  new Date().toISOString(),
              }
            );

          setSavingsContributions(
            (current) => [
              ...current,
              contribution,
            ]
          );
        } catch (
          contributionError
        ) {
          console.error(
            "Contribution reference failed:",
            contributionError
          );

          setError(
            "The savings transaction was created, but the history reference could not be saved."
          );
        }

        /* ------------------------------------------------------
           REFRESH TRANSACTIONS
        ------------------------------------------------------ */

        await dispatch(
          fetchTransactions(
            userId
          )
        );

        setShowContributionModal(
          false
        );

        setSelectedGoal(null);
      } catch (err) {
        console.error(
          "Contribution failed:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to add savings contribution."
        );
      } finally {
        setOperationLoading(
          false
        );
      }
    };

  /* ============================================================
     HISTORY FOR GOAL

     History is derived from TRANSACTIONS.

     Contribution reference is joined by transactionId.
  ============================================================ */

  const getGoalHistory = (
    goalId
  ) => {
    return savingsTransactions
      .filter(
        (transaction) =>
          String(
            transaction.savingsGoalId
          ) === String(goalId)
      )
      .sort(
        (a, b) =>
          new Date(b.date) -
          new Date(a.date)
      )
      .map((transaction) => {
        const reference =
          savingsContributions.find(
            (item) =>
              item.transactionId ===
              transaction.id
          );

        return {
          transaction,
          reference,
        };
      });
  };

  /* ============================================================
     DELETE SAVINGS CONTRIBUTION

     Financial transaction = source of truth.

     Therefore deleting a contribution from history should also
     delete its linked SAVINGS transaction.

     Sequence:
       1. Delete transaction
       2. Delete reference
  ============================================================ */

  const handleDeleteContribution =
    async (
      transaction,
      reference
    ) => {
      const confirmed =
        window.confirm(
          `Delete this savings contribution of ${formatCurrency(
            transaction.amount
          )}?\n\nThis will remove the SAVINGS transaction as well.`
        );

      if (!confirmed)
        return;

      try {
        setOperationLoading(
          true
        );
        setError("");

        /* ------------------------------------------------------
           DELETE TRANSACTION FIRST
        ------------------------------------------------------ */

        await dispatch(
          removeTransaction(
            transaction.id
          )
        ).unwrap();

        /* ------------------------------------------------------
           DELETE REFERENCE

           If reference deletion fails, the financial source of
           truth is already correct because the transaction is gone.
        ------------------------------------------------------ */

        if (reference?.id) {
          try {
            await deleteSavingsContribution(
              reference.id
            );

            setSavingsContributions(
              (current) =>
                current.filter(
                  (item) =>
                    item.id !==
                    reference.id
                )
            );
          } catch (
            referenceError
          ) {
            console.error(
              "Contribution reference delete failed:",
              referenceError
            );

            setError(
              "Transaction was deleted, but the contribution history reference could not be removed."
            );
          }
        }

        await dispatch(
          fetchTransactions(
            userId
          )
        );
      } catch (err) {
        console.error(
          "Delete contribution failed:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to delete savings contribution."
        );
      } finally {
        setOperationLoading(
          false
        );
      }
    };

  /* ============================================================
     LOADING
  ============================================================ */

  if (
    loading ||
    transactionLoading
  ) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Savings
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Loading your savings data...
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-400">
          Loading...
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

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-2xl font-bold text-white">
            Savings
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Track your savings capacity and financial goals.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddGoal}
          disabled={operationLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiPlus />
          Add Goal
        </button>

      </div>

      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-300">

          <span>{error}</span>

          <button
            type="button"
            onClick={() =>
              setError("")
            }
            className="rounded-lg p-1 text-red-300 hover:bg-red-950 hover:text-white"
          >
            <FiX />
          </button>

        </div>
      )}

      {/* ======================================================
          PERIOD SELECTOR
      ====================================================== */}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
              <FiCalendar />
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Savings View
              </p>

              <p className="text-sm font-semibold text-white">
                {selectedPeriodLabel}
              </p>
            </div>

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
                    event.target
                      .value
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
                    event.target
                      .value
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
      </section>

      {/* ======================================================
          SUMMARY CARDS
      ====================================================== */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* INCOME */}

        <SummaryCard
          title={
            viewMode ===
            "monthly"
              ? "Monthly Income"
              : "Yearly Income"
          }
          value={formatCurrency(
            periodIncome
          )}
          icon={
            <FiArrowUpRight />
          }
          valueClass="text-emerald-400"
          iconClass="bg-emerald-950/60 text-emerald-400"
        />

        {/* EXPENSE */}

        <SummaryCard
          title={
            viewMode ===
            "monthly"
              ? "Monthly Expenses"
              : "Yearly Expenses"
          }
          value={formatCurrency(
            periodExpense
          )}
          icon={
            <FiArrowUpRight className="rotate-90" />
          }
          valueClass="text-red-400"
          iconClass="bg-red-950/60 text-red-400"
        />

        {/* SAVINGS */}

        <SummaryCard
          title={
            viewMode ===
            "monthly"
              ? "Saved This Month"
              : "Saved This Year"
          }
          value={formatCurrency(
            periodSavings
          )}
          icon={<FiDollarSign />}
          valueClass="text-emerald-400"
          iconClass="bg-emerald-950/60 text-emerald-400"
        />

        {/* SAVINGS RATE */}

        <SummaryCard
          title="Savings Rate"
          value={`${savingsRate.toFixed(
            1
          )}%`}
          icon={
            <FiArrowUpRight />
          }
          valueClass="text-emerald-400"
          iconClass="bg-emerald-950/60 text-emerald-400"
        />

      </section>

      {/* ======================================================
          CAPACITY + GOAL OVERVIEW
      ====================================================== */}

      <section className="grid gap-4 xl:grid-cols-2">

        {/* ====================================================
            SAVINGS CAPACITY
        ==================================================== */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60">

          <div className="border-b border-slate-800 px-5 py-4">

            <h2 className="text-base font-semibold text-white">
              Savings Capacity
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Based on actual transactions for{" "}
              {selectedPeriodLabel}
            </p>

          </div>

          <div className="space-y-5 p-5">

            <MetricRow
              label="Income"
              value={formatCurrency(
                periodIncome
              )}
              valueClass="text-emerald-400"
            />

            <MetricRow
              label="Expenses"
              value={formatCurrency(
                periodExpense
              )}
              valueClass="text-red-400"
            />

            <MetricRow
              label="Savings"
              value={formatCurrency(
                periodSavings
              )}
              valueClass="text-emerald-400"
            />

            <div>

              <div className="mb-2 flex items-center justify-between text-xs">

                <span className="text-slate-500">
                  Savings Rate
                </span>

                <span className="font-semibold text-emerald-400">
                  {savingsRate.toFixed(
                    1
                  )}
                  %
                </span>

              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${Math.min(
                      savingsRate,
                      100
                    )}%`,
                  }}
                />

              </div>

            </div>

            <div className="grid gap-3 sm:grid-cols-2">

              <div className="rounded-xl bg-slate-800/70 p-4">

                <p className="text-xs text-slate-500">
                  Available after Expenses
                </p>

                <p className="mt-2 text-lg font-bold text-white">
                  {formatCurrency(
                    availableAfterExpense
                  )}
                </p>

              </div>

              <div className="rounded-xl bg-slate-800/70 p-4">

                <p className="text-xs text-slate-500">
                  Remaining after Savings
                </p>

                <p className="mt-2 text-lg font-bold text-emerald-400">
                  {formatCurrency(
                    availableAfterSavings
                  )}
                </p>

              </div>

            </div>

          </div>
        </div>

        {/* ====================================================
            GOAL OVERVIEW
        ==================================================== */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60">

          <div className="border-b border-slate-800 px-5 py-4">

            <h2 className="text-base font-semibold text-white">
              Goal Overview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Overall progress across your savings goals
            </p>

          </div>

          <div className="space-y-5 p-5">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-xs text-slate-500">
                  Total Saved
                </p>

                <p className="mt-1 text-xl font-bold text-emerald-400">
                  {formatCurrency(
                    totalSaved
                  )}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-500">
                  Target
                </p>

                <p className="mt-1 text-lg font-semibold text-white">
                  {formatCurrency(
                    totalTarget
                  )}
                </p>
              </div>

            </div>

            <div>

              <div className="mb-2 flex items-center justify-between text-xs">

                <span className="text-slate-500">
                  Overall Progress
                </span>

                <span className="font-semibold text-emerald-400">
                  {overallProgress.toFixed(
                    1
                  )}
                  %
                </span>

              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${overallProgress}%`,
                  }}
                />

              </div>

            </div>

            <div className="grid grid-cols-2 gap-3">

              <div className="rounded-xl bg-slate-800/70 p-4">

                <p className="text-xs text-slate-500">
                  Active Goals
                </p>

                <p className="mt-2 text-xl font-bold text-white">
                  {savingsGoals.length}
                </p>

              </div>

              <div className="rounded-xl bg-slate-800/70 p-4">

                <p className="text-xs text-slate-500">
                  Remaining
                </p>

                <p className="mt-2 text-xl font-bold text-emerald-400">
                  {formatCurrency(
                    totalRemaining
                  )}
                </p>

              </div>

            </div>

          </div>
        </div>

      </section>

      {/* ======================================================
          SAVINGS GOALS
      ====================================================== */}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="flex flex-col gap-3 border-b border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-base font-semibold text-white">
              Savings Goals
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Track progress toward your financial goals.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddGoal}
            disabled={operationLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            <FiPlus />
            Add Goal
          </button>

        </div>

        {goalsWithProgress.length ===
        0 ? (

          <div className="px-6 py-14 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-2xl text-slate-500">
              <FiTarget />
            </div>

            <h3 className="mt-4 font-semibold text-white">
              No savings goals yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Create your first savings goal to start tracking your progress.
            </p>

            <button
              type="button"
              onClick={openAddGoal}
              className="mt-5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Create Goal
            </button>

          </div>

        ) : (

          <div className="divide-y divide-slate-800">

            {goalsWithProgress.map(
              (goal) => {

                const history =
                  getGoalHistory(
                    goal.id
                  );

                const expanded =
                  expandedGoalId ===
                  goal.id;

                const completed =
                  goal.progress >=
                  100;

                return (

                  <div
                    key={goal.id}
                    className="p-5"
                  >

                    {/* GOAL HEADER */}

                    <div className="flex items-start justify-between gap-4">

                      <div className="flex min-w-0 items-start gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
                          <FiTarget className="text-xl" />
                        </div>

                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-2">

                            <h3 className="truncate font-semibold text-white">
                              {goal.name}
                            </h3>

                            {completed && (
                              <span className="rounded-full bg-emerald-950/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
                                Completed
                              </span>
                            )}

                          </div>

                          <p className="mt-1 text-xs text-slate-500">
                            {goal.targetDate
                              ? `Target ${formatDate(
                                  goal.targetDate
                                )}`
                              : "No target date"}
                          </p>

                          {goal.description && (
                            <p className="mt-1 text-xs text-slate-500">
                              {goal.description}
                            </p>
                          )}

                        </div>

                      </div>

                      <div className="flex shrink-0 items-center gap-1">

                        <button
                          type="button"
                          onClick={() =>
                            openEditGoal(
                              goal
                            )
                          }
                          disabled={
                            operationLoading
                          }
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white disabled:opacity-40"
                          title="Edit goal"
                        >
                          <FiEdit2 />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteGoal(
                              goal
                            )
                          }
                          disabled={
                            operationLoading
                          }
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-950/50 hover:text-red-400 disabled:opacity-40"
                          title="Delete goal"
                        >
                          <FiTrash2 />
                        </button>

                      </div>

                    </div>

                    {/* GOAL VALUES */}

                    <div className="mt-5 grid gap-4 sm:grid-cols-3">

                      <div>

                        <p className="text-xs text-slate-500">
                          Saved
                        </p>

                        <p className="mt-1 text-lg font-bold text-emerald-400">
                          {formatCurrency(
                            goal.savedAmount
                          )}
                        </p>

                      </div>

                      <div>

                        <p className="text-xs text-slate-500">
                          Target
                        </p>

                        <p className="mt-1 text-lg font-semibold text-white">
                          {formatCurrency(
                            goal.targetAmount
                          )}
                        </p>

                      </div>

                      <div>

                        <p className="text-xs text-slate-500">
                          Remaining
                        </p>

                        <p className="mt-1 text-lg font-semibold text-white">
                          {formatCurrency(
                            goal.remainingAmount
                          )}
                        </p>

                      </div>

                    </div>

                    {/* PROGRESS */}

                    <div className="mt-5">

                      <div className="mb-2 flex items-center justify-between text-xs">

                        <span className="text-slate-500">
                          {goal.progress.toFixed(
                            1
                          )}
                          % complete
                        </span>

                        <span className="font-medium text-slate-400">
                          {formatCurrency(
                            goal.savedAmount
                          )}{" "}
                          /{" "}
                          {formatCurrency(
                            goal.targetAmount
                          )}
                        </span>

                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">

                        <div
                          className={`h-full rounded-full transition-all ${
                            completed
                              ? "bg-emerald-400"
                              : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${goal.progress}%`,
                          }}
                        />

                      </div>

                    </div>

                    {/* ACTIONS */}

                    <div className="mt-5 flex flex-wrap gap-2">

                      {!completed && (
                        <button
                          type="button"
                          onClick={() =>
                            openContributionModal(
                              goal
                            )
                          }
                          disabled={
                            operationLoading
                          }
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                        >
                          <FiPlus />
                          Contribute
                        </button>
                      )}

                      {completed && (
                        <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-950/50 px-4 py-2.5 text-sm font-semibold text-emerald-400">
                          <FiCheck />
                          Goal Completed
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGoalId(
                            expanded
                              ? null
                              : goal.id
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                      >
                        <FiClock />

                        {expanded
                          ? "Hide History"
                          : "View History"}
                      </button>

                    </div>

                    {/* HISTORY */}

                    {expanded && (
                      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/50">

                        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">

                          <div>
                            <p className="text-sm font-semibold text-white">
                              Contribution History
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500">
                              Transactions linked to{" "}
                              {goal.name}
                            </p>
                          </div>

                          <span className="text-xs text-slate-500">
                            {history.length}{" "}
                            {history.length ===
                            1
                              ? "transaction"
                              : "transactions"}
                          </span>

                        </div>

                        {history.length ===
                        0 ? (

                          <div className="px-4 py-8 text-center text-sm text-slate-500">
                            No savings transactions for this goal yet.
                          </div>

                        ) : (

                          <div className="divide-y divide-slate-800">

                            {history.map(
                              ({
                                transaction,
                                reference,
                              }) => (

                                <div
                                  key={
                                    transaction.id
                                  }
                                  className="flex items-center justify-between gap-4 px-4 py-3"
                                >

                                  <div className="flex min-w-0 items-center gap-3">

                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
                                      <FiArrowUpRight />
                                    </div>

                                    <div className="min-w-0">

                                      <p className="font-medium text-white">
                                        {formatCurrency(
                                          transaction.amount
                                        )}
                                      </p>

                                      <p className="mt-0.5 text-xs text-slate-500">
                                        {formatDate(
                                          transaction.date
                                        )}

                                        {" · "}

                                        {transaction.description ||
                                          "Savings contribution"}
                                      </p>

                                      <p className="mt-0.5 truncate text-[11px] text-slate-600">
                                        Transaction:{" "}
                                        {
                                          transaction.id
                                        }
                                      </p>

                                    </div>

                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteContribution(
                                        transaction,
                                        reference
                                      )
                                    }
                                    disabled={
                                      operationLoading
                                    }
                                    className="rounded-lg p-2 text-slate-600 hover:bg-red-950/40 hover:text-red-400 disabled:opacity-40"
                                    title="Delete savings transaction"
                                  >
                                    <FiTrash2 />
                                  </button>

                                </div>

                              )
                            )}

                          </div>

                        )}

                      </div>
                    )}

                  </div>

                );
              }
            )}

          </div>

        )}

      </section>

      {/* ======================================================
          RECENT SAVINGS TRANSACTIONS
      ====================================================== */}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60">

        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

          <div>

            <h2 className="text-base font-semibold text-white">
              Recent Savings Transactions
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              SAVINGS transactions for{" "}
              {selectedPeriodLabel}
            </p>

          </div>

          <span className="text-xs text-slate-500">
            {
              periodTransactions.filter(
                (transaction) =>
                  transaction.type ===
                  "SAVINGS"
              ).length
            }{" "}
            transactions
          </span>

        </div>

        {periodTransactions.filter(
          (transaction) =>
            transaction.type ===
            "SAVINGS"
        ).length === 0 ? (

          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No savings transactions for this period.
          </div>

        ) : (

          <div className="divide-y divide-slate-800">

            {periodTransactions
              .filter(
                (transaction) =>
                  transaction.type ===
                  "SAVINGS"
              )
              .sort(
                (a, b) =>
                  new Date(b.date) -
                  new Date(a.date)
              )
              .map(
                (transaction) => {

                  const goal =
                    savingsGoals.find(
                      (item) =>
                        item.id ===
                        transaction.savingsGoalId
                    );

                  return (
                    <div
                      key={
                        transaction.id
                      }
                      className="flex items-center gap-4 px-5 py-4"
                    >

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
                        <FiArrowUpRight className="text-lg" />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="font-medium text-white">
                          {transaction.description ||
                            "Savings contribution"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {goal?.name ||
                            "Savings Goal"}{" "}
                          ·{" "}
                          {formatDate(
                            transaction.date
                          )}
                        </p>

                      </div>

                      <div className="text-right">

                        <p className="font-semibold text-emerald-400">
                          +
                          {formatCurrency(
                            transaction.amount
                          )}
                        </p>

                        <p className="mt-1 text-[10px] uppercase tracking-wide text-emerald-500/60">
                          SAVINGS
                        </p>

                      </div>

                    </div>
                  );
                }
              )}

          </div>

        )}

      </section>

      {/* ======================================================
          ADD / EDIT GOAL MODAL
      ====================================================== */}

      {showGoalModal && (
        <Modal
          title={
            editingGoal
              ? "Edit Savings Goal"
              : "Add Savings Goal"
          }
          onClose={closeGoalModal}
        >

          <form
            onSubmit={
              handleGoalSubmit
            }
            className="space-y-4"
          >

            <FormField
              label="Goal Name"
              name="name"
              value={
                goalForm.name
              }
              onChange={
                handleGoalInputChange
              }
              placeholder="Emergency Fund"
            />

            <FormField
              label="Target Amount"
              name="targetAmount"
              type="number"
              min="1"
              value={
                goalForm.targetAmount
              }
              onChange={
                handleGoalInputChange
              }
              placeholder="200000"
            />

            <FormField
              label="Target Date"
              name="targetDate"
              type="date"
              value={
                goalForm.targetDate
              }
              onChange={
                handleGoalInputChange
              }
              required={false}
            />

            <FormField
              label="Description"
              name="description"
              value={
                goalForm.description
              }
              onChange={
                handleGoalInputChange
              }
              placeholder="Build emergency fund"
              required={false}
            />

            <ModalActions
              onCancel={
                closeGoalModal
              }
              loading={
                operationLoading
              }
              submitLabel={
                editingGoal
                  ? "Update Goal"
                  : "Create Goal"
              }
            />

          </form>

        </Modal>
      )}

      {/* ======================================================
          CONTRIBUTION MODAL
      ====================================================== */}

      {showContributionModal &&
        selectedGoal && (
          <Modal
            title={`Contribute to ${selectedGoal.name}`}
            onClose={
              closeContributionModal
            }
          >

            <form
              onSubmit={
                handleContributionSubmit
              }
              className="space-y-4"
            >

              <div className="rounded-xl border border-emerald-900/50 bg-emerald-950/20 p-4">

                <div className="flex items-center justify-between">

                  <span className="text-xs text-slate-500">
                    Current Saved
                  </span>

                  <span className="font-semibold text-emerald-400">
                    {formatCurrency(
                      selectedGoal.savedAmount
                    )}
                  </span>

                </div>

                <div className="mt-2 flex items-center justify-between">

                  <span className="text-xs text-slate-500">
                    Target
                  </span>

                  <span className="font-semibold text-white">
                    {formatCurrency(
                      selectedGoal.targetAmount
                    )}
                  </span>

                </div>

                <div className="mt-2 flex items-center justify-between">

                  <span className="text-xs text-slate-500">
                    Remaining
                  </span>

                  <span className="font-semibold text-amber-400">
                    {formatCurrency(
                      selectedGoal.remainingAmount
                    )}
                  </span>

                </div>

              </div>

              <FormField
                label="Contribution Amount"
                name="amount"
                type="number"
                min="1"
                value={
                  contributionForm.amount
                }
                onChange={
                  handleContributionInputChange
                }
                placeholder="5000"
              />

              <FormField
                label="Date"
                name="date"
                type="date"
                value={
                  contributionForm.date
                }
                onChange={
                  handleContributionInputChange
                }
              />

              <FormField
                label="Note"
                name="note"
                value={
                  contributionForm.note
                }
                onChange={
                  handleContributionInputChange
                }
                placeholder="Monthly savings"
                required={false}
              />

              <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">

                <div className="flex items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-950/60 text-emerald-400">
                    <FiDollarSign />
                  </div>

                  <div>

                    <p className="text-sm font-medium text-white">
                      SAVINGS transaction
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      This contribution will be recorded as a SAVINGS transaction and linked to this goal.
                    </p>

                  </div>

                </div>

              </div>

              <ModalActions
                onCancel={
                  closeContributionModal
                }
                loading={
                  operationLoading
                }
                submitLabel="Add Contribution"
              />

            </form>

          </Modal>
        )}

    </div>
  );
}

/* ============================================================
   SUMMARY CARD
============================================================ */

function SummaryCard({
  title,
  value,
  icon,
  valueClass = "text-white",
  iconClass = "bg-slate-800 text-slate-300",
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

      <div className="flex items-start justify-between gap-4">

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
}

/* ============================================================
   METRIC ROW
============================================================ */

function MetricRow({
  label,
  value,
  valueClass = "text-white",
}) {
  return (
    <div className="flex items-center justify-between">

      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span
        className={`font-semibold ${valueClass}`}
      >
        {value}
      </span>

    </div>
  );
}

/* ============================================================
   FORM FIELD
============================================================ */

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
  min,
  required = true,
}) {
  return (
    <div>

      <label className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        required={required}
        className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 transition focus:border-emerald-500"
      />

    </div>
  );
}

/* ============================================================
   MODAL
============================================================ */

function Modal({
  title,
  onClose,
  children,
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >

      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

          <h2 className="text-lg font-semibold text-white">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white"
          >
            <FiX />
          </button>

        </div>

        <div className="p-5">
          {children}
        </div>

      </div>

    </div>
  );
}

/* ============================================================
   MODAL ACTIONS
============================================================ */

function ModalActions({
  onCancel,
  loading,
  submitLabel,
}) {
  return (
    <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">

      <button
        type="button"
        onClick={onCancel}
        disabled={loading}
        className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          "Saving..."
        ) : (
          <>
            <FiCheck />
            {submitLabel}
          </>
        )}
      </button>

    </div>
  );
}

export default Savings;