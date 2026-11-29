import axiosClient, {
  getResponseData,
  normalizeResource,
} from "../../api/axiosClient";

const normalizeBudget = (budget) => {
  const normalized = normalizeResource(budget);
  const category =
    budget.categoryId && typeof budget.categoryId === "object"
      ? normalizeResource(budget.categoryId)
      : null;

  const month = String(budget.month).padStart(2, "0");

  return {
    ...normalized,
    categoryId: category?.id ?? budget.categoryId,
    category,
    month: `${budget.year}-${month}`,
    limit: budget.amount,
  };
};

const toApiBudget = ({ month, limit, ...budgetData }) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return {
    ...budgetData,
    amount: Number(limit),
    month: monthNumber,
    year,
  };
};

export const getBudgets = async () => {
  const response = await axiosClient.get("/budgets");
  return getResponseData(response).map(normalizeBudget);
};

export const addBudget = async (budgetData) => {
  const response = await axiosClient.post(
    "/budgets",
    toApiBudget(budgetData),
  );

  return normalizeBudget(getResponseData(response));
};

export const editBudget = async (budgetId, budgetData) => {
  const response = await axiosClient.put(
    `/budgets/${budgetId}`,
    toApiBudget(budgetData),
  );

  return normalizeBudget(getResponseData(response));
};

export const deleteBudget = async (budgetId) => {
  await axiosClient.delete(`/budgets/${budgetId}`);
};