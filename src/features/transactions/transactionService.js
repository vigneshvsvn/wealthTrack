import axiosClient from "../../api/axiosClient";

export const getTransactionsByUser = async (userId) => {
  const response = await axiosClient.get(`/transactions?userId=${userId}`);

  return response.data;
};

export const createTransaction = async (transactionData) => {
  const response = await axiosClient.post("/transactions", transactionData);

  return response.data;
};

export const updateTransaction = async (transactionId, transactionData) => {
  const response = await axiosClient.put(
    `/transactions/${transactionId}`,
    transactionData,
  );

  return response.data;
};

export const deleteTransaction = async (transactionId) => {
  await axiosClient.delete(`/transactions/${transactionId}`);

  return transactionId;
};
