import axiosClient, {
  getResponseData,
  normalizeResource,
} from "../../api/axiosClient";

const normalizeGoal = (goal) => {
  const normalized = normalizeResource(goal);
  return {
    ...normalized,
    name: goal.goalName,
    savedAmount: goal.currentAmount,
  };
};

const toApiGoal = (goal) => ({
  goalName: goal.goalName || goal.name,
  targetAmount: goal.targetAmount,
  targetDate: goal.targetDate,
});

export const getSavingsGoals = async () => {
  const response = await axiosClient.get("/savings-goals");
  return getResponseData(response).map(normalizeGoal);
};

export const createSavingsGoal = async (goalData) => {
  const response = await axiosClient.post(
    "/savings-goals",
    toApiGoal(goalData),
  );
  return normalizeGoal(getResponseData(response));
};

export const updateSavingsGoal = async (goalId, goalData) => {
  const response = await axiosClient.put(
    `/savings-goals/${goalId}`,
    toApiGoal(goalData),
  );
  return normalizeGoal(getResponseData(response));
};

export const deleteSavingsGoal = async (goalId) => {
  await axiosClient.delete(`/savings-goals/${goalId}`);
  return goalId;
};