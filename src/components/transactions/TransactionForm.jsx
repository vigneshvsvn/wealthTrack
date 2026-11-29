import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getCategories } from "../../features/transactions/categoryService";
import { getSavingsGoals } from "../../features/savings/savingsService";
import {
    addTransaction,
    editTransaction,
    clearTransactionError,
} from "../../features/transactions/transactionSlice";

const getInitialFormData = (transaction) => ({
    type: transaction?.type || "EXPENSE",
    amount: transaction?.amount ?? "",
    categoryId: transaction?.categoryId || "",
    date:
        transaction?.date ||
        new Date().toISOString().split("T")[0],
    note: transaction?.note || "",
    savingsGoalId: transaction?.savingsGoalId || "",
});

function TransactionForm({
    transaction = null,
    onSuccess,
    onCancel,
}) {
    const dispatch = useDispatch();

    const { user } = useSelector((state) => state.auth);

    const {
        operationLoading,
        error,
    } = useSelector((state) => state.transactions);

    const [formData, setFormData] = useState(
        getInitialFormData(transaction)
    );

    const [categories, setCategories] = useState([]);
    const [categoryLoading, setCategoryLoading] =
        useState(false);

    const [categoryError, setCategoryError] =
        useState("");
    const [goals, setGoals] = useState([]);
    const [goalLoading, setGoalLoading] = useState(false);
    const [goalError, setGoalError] = useState("");

    const [formError, setFormError] = useState("");

    const isEditMode = Boolean(transaction);

    useEffect(() => {
        dispatch(clearTransactionError());
    }, [dispatch]);

    useEffect(() => {
        const loadCategories = async () => {
            try {
                setCategoryLoading(true);
                setCategoryError("");

                const data = await getCategories();

                setCategories(data);
            } catch (error) {
                console.error(
                    "Category loading error:",
                    error
                );

                setCategoryError(
                    "Unable to load categories."
                );
            } finally {
                setCategoryLoading(false);
            }
        };

        loadCategories();
    }, []);

    useEffect(() => {
        if (formData.type !== "SAVINGS") return;

        const loadGoals = async () => {
            try {
                setGoalLoading(true);
                setGoalError("");
                setGoals(await getSavingsGoals());
            } catch (error) {
                setGoalError("Unable to load savings goals.");
            } finally {
                setGoalLoading(false);
            }
        };

        loadGoals();
    }, [formData.type]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setFormError("");

        if (error) {
            dispatch(clearTransactionError());
        }
    };

    const validateForm = () => {
        if (!formData.amount) {
            return "Amount is required.";
        }

        if (Number(formData.amount) < 1) {
            return "Amount must be at least 1.";
        }

        if (!Number.isFinite(Number(formData.amount))) {
            return "Please enter a valid amount.";
        }

        if (!formData.categoryId) {
            return "Please select a category.";
        }

        const selectedCategory = categories.find(
            (category) => category.id === formData.categoryId
        );

        if (!selectedCategory) {
            return "Please select a valid category.";
        }

        if (selectedCategory.type !== formData.type) {
            return "Selected category does not match transaction type.";
        }

        if (!formData.date) {
            return "Date is required.";
        }

        return "";
    };

    const resetForm = () => {
        setFormData(getInitialFormData(null));
        setFormError("");
        dispatch(clearTransactionError());
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError("");

        const validationError = validateForm();

        if (validationError) {
            setFormError(validationError);
            return;
        }

        if (!user?.id) {
            setFormError(
                "User session is not available."
            );
            return;
        }

            const transactionData = {
            type: formData.type,
            amount: Number(formData.amount),
            categoryId: formData.categoryId,
            date: formData.date,
            note: formData.note.trim(),
            savingsGoalId:
                formData.type === "SAVINGS"
                    ? formData.savingsGoalId || null
                    : null,
        };

        try {
            let result;

            if (isEditMode) {
                result = await dispatch(
                    editTransaction({
                        transactionId: transaction.id,
                        transactionData,
                    })
                );
            } else {
                result = await dispatch(
                    addTransaction(transactionData)
                );
            }

            if (
                addTransaction.fulfilled.match(result) ||
                editTransaction.fulfilled.match(result)
            ) {
                resetForm();

                if (onSuccess) {
                    onSuccess();
                }
            }
        } catch (error) {
            console.error(
                "Transaction submit error:",
                error
            );
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-white">
                        {isEditMode
                            ? "Edit Transaction"
                            : "Add Transaction"}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        {isEditMode
                            ? "Update your transaction details."
                            : "Record your income, expense, or savings."}
                    </p>
                </div>

                {isEditMode && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="text-sm text-slate-400 hover:text-white"
                    >
                        Cancel
                    </button>
                )}
            </div>

            {formError && (
                <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                    {formError}
                </div>
            )}

            {error && (
                <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                    {error}
                </div>
            )}

            {categoryError && (
                <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                    {categoryError}
                </div>
            )}

            {goalError && (
                <div className="rounded-lg border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                    {goalError}
                </div>
            )}

            <div>
                <label className="mb-2 block text-sm text-slate-300">
                    Transaction Type
                </label>

                <div className="grid grid-cols-3 gap-3">
                    <label
                        className={`cursor-pointer rounded-lg border p-3 text-center ${formData.type === "EXPENSE"
                            ? "border-red-500 bg-red-950/30 text-red-300"
                            : "border-slate-700 text-slate-400"
                            }`}
                    >
                        <input
                            type="radio"
                            name="type"
                            value="EXPENSE"
                            checked={formData.type === "EXPENSE"}
                            onChange={handleChange}
                            className="sr-only"
                        />

                        💸 Expense
                    </label>

                    <label
                        className={`cursor-pointer rounded-lg border p-3 text-center ${formData.type === "INCOME"
                            ? "border-emerald-500 bg-emerald-950/30 text-emerald-300"
                            : "border-slate-700 text-slate-400"
                            }`}
                    >
                        <input
                            type="radio"
                            name="type"
                            value="INCOME"
                            checked={formData.type === "INCOME"}
                            onChange={handleChange}
                            className="sr-only"
                        />

                        💰 Income
                    </label>

                    <label
                        className={`cursor-pointer rounded-lg border p-3 text-center ${formData.type === "SAVINGS"
                            ? "border-blue-500 bg-blue-950/30 text-blue-300"
                            : "border-slate-700 text-slate-400"
                            }`}
                    >
                        <input
                            type="radio"
                            name="type"
                            value="SAVINGS"
                            checked={formData.type === "SAVINGS"}
                            onChange={handleChange}
                            className="sr-only"
                        />

                        🏦 Savings
                    </label>
                </div>
            </div>

            <div>
                <label className="mb-2 block text-sm text-slate-300">
                    Amount
                </label>

                <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    min="1"
                    step="0.01"
                    placeholder="Enter amount"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm text-slate-300">
                    Category
                </label>

                <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    disabled={categoryLoading}
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
                >
                    <option value="">
                        {categoryLoading
                            ? "Loading categories..."
                            : "Select category"}
                    </option>

                    {categories
                        .filter(
                            (category) =>
                                category.type === formData.type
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

            {formData.type === "SAVINGS" && (
                <div>
                    <label className="mb-2 block text-sm text-slate-300">
                        Savings Goal <span className="text-slate-500">(optional)</span>
                    </label>
                    <select
                        name="savingsGoalId"
                        value={formData.savingsGoalId}
                        onChange={handleChange}
                        disabled={goalLoading}
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-400"
                    >
                        <option value="">
                            {goalLoading ? "Loading goals..." : "General savings (no goal)"}
                        </option>
                        {goals.map((goal) => (
                            <option key={goal.id} value={goal.id}>
                                {goal.name}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            <div>
                <label className="mb-2 block text-sm text-slate-300">
                    Date
                </label>

                <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm text-slate-300">
                    Note
                </label>

                <textarea
                    name="note"
                    value={formData.note}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Optional note"
                    className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-emerald-400"
                />
            </div>

            <button
                type="submit"
                disabled={operationLoading || categoryLoading}
                className="w-full rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {operationLoading
                    ? "Saving..."
                    : isEditMode
                        ? "Update Transaction"
                        : "Add Transaction"}
            </button>
        </form>
    );
}

export default TransactionForm;