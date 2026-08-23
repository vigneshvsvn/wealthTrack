import axiosClient from "../../api/axiosClient";

// ============================================================
// SAVINGS GOALS
// ============================================================

export const getSavingsGoals = async (userId) => {
  const response = await axiosClient.get(
    `/savingsGoals?userId=${encodeURIComponent(userId)}`
  );

  return response.data;
};

export const createSavingsGoal = async (goalData) => {
  const response = await axiosClient.post(
    "/savingsGoals",
    goalData
  );

  return response.data;
};

export const updateSavingsGoal = async (
  goalId,
  goalData
) => {
  const response = await axiosClient.patch(
    `/savingsGoals/${goalId}`,
    goalData
  );

  return response.data;
};

export const deleteSavingsGoal = async (goalId) => {
  await axiosClient.delete(
    `/savingsGoals/${goalId}`
  );

  return goalId;
};

// ============================================================
// SAVINGS CONTRIBUTIONS
// ============================================================

export const getSavingsContributions = async (
  userId
) => {
  const response = await axiosClient.get(
    `/savingsContributions?userId=${encodeURIComponent(
      userId
    )}`
  );

  return response.data;
};

export const createSavingsContribution = async (
  contributionData
) => {
  const response = await axiosClient.post(
    "/savingsContributions",
    contributionData
  );

  return response.data;
};

export const deleteSavingsContribution = async (
  contributionId
) => {
  await axiosClient.delete(
    `/savingsContributions/${contributionId}`
  );

  return contributionId;
};