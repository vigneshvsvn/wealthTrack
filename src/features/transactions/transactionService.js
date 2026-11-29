import axiosClient, {
  getResponseData,
  normalizeResource,
} from "../../api/axiosClient";

const normalizeTransaction = (transaction) => {
  const normalized = normalizeResource(transaction);
  const category =
    transaction.categoryId && typeof transaction.categoryId === "object"
      ? normalizeResource(transaction.categoryId)
      : null;

  return {
    ...normalized,
    categoryId: category?.id ?? transaction.categoryId,
    savingsGoalId:
      typeof transaction.savingsGoalId === "object"
        ? transaction.savingsGoalId?.id || transaction.savingsGoalId?._id
        : transaction.savingsGoalId || null,
    category,
    date: transaction.date
      ? String(transaction.date).slice(0, 10)
      : transaction.date,
  };
};

export const getTransactionsByUser = async () => {
  const transactions = [];
  let page = 1;

  while (true) {
    const response = await axiosClient.get("/transactions", {
      params: { page, limit: 100 },
    });
    const data = getResponseData(response);
    transactions.push(...data.map(normalizeTransaction));
    const totalPages = response.data.pagination?.totalPages ?? 1;
    if (page >= totalPages) break;
    page += 1;
  }

  return transactions;
};

export const createTransaction = async (transactionData) => {
  const response = await axiosClient.post("/transactions", transactionData);
  return normalizeTransaction(getResponseData(response));
};

export const updateTransaction = async (transactionId, transactionData) => {
  const response = await axiosClient.put(
    `/transactions/${transactionId}`,
    transactionData,
  );

  return normalizeTransaction(getResponseData(response));
};

export const deleteTransaction = async (transactionId) => {
  await axiosClient.delete(`/transactions/${transactionId}`);

  return transactionId;
};
