import axiosClient from "../../api/axiosClient";

export const getBudgets = async (userId) => {
  const response = await axiosClient.get(
    `/budgets?userId=${encodeURIComponent(userId)}`
  );

  return response.data;
};

export const addBudget = async (budgetData) => {
  const response = await axiosClient.post(
    "/budgets",
    budgetData
  );

  return response.data;
};

export const editBudget = async (budgetId, budgetData) => {
  const response = await axiosClient.put(
    `/budgets/${budgetId}`,
    budgetData
  );

  return response.data;
};

export const deleteBudget = async (budgetId) => {
  await axiosClient.delete(`/budgets/${budgetId}`);
};