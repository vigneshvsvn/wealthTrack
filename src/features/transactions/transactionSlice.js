import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getTransactionsByUser,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "./transactionService";

export const fetchTransactions = createAsyncThunk(
  "transactions/fetchTransactions",
  async (userId, { rejectWithValue }) => {
    try {
      return await getTransactionsByUser(userId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to fetch transactions.",
      );
    }
  },
);

export const addTransaction = createAsyncThunk(
  "transactions/addTransaction",
  async (transactionData, { rejectWithValue }) => {
    try {
      return await createTransaction(transactionData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to create transaction.",
      );
    }
  },
);

export const editTransaction = createAsyncThunk(
  "transactions/editTransaction",
  async ({ transactionId, transactionData }, { rejectWithValue }) => {
    try {
      return await updateTransaction(transactionId, transactionData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to update transaction.",
      );
    }
  },
);

export const removeTransaction = createAsyncThunk(
  "transactions/removeTransaction",
  async (transactionId, { rejectWithValue }) => {
    try {
      await deleteTransaction(transactionId);
      return transactionId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to delete transaction.",
      );
    }
  },
);

const initialState = {
  items: [],
  loading: false,
  operationLoading: false,
  error: null,
};

const transactionSlice = createSlice({
  name: "transactions",

  initialState,

  reducers: {
    clearTransactionError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })

      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Unable to fetch transactions.";
      })

      // ADD
      .addCase(addTransaction.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })

      .addCase(addTransaction.fulfilled, (state, action) => {
        state.operationLoading = false;
        state.items.unshift(action.payload);
      })

      .addCase(addTransaction.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload || "Unable to create transaction.";
      })

      // EDIT
      .addCase(editTransaction.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })

      .addCase(editTransaction.fulfilled, (state, action) => {
        state.operationLoading = false;

        const index = state.items.findIndex(
          (transaction) => transaction.id === action.payload.id,
        );

        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })

      .addCase(editTransaction.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload || "Unable to update transaction.";
      })

      // DELETE
      .addCase(removeTransaction.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })

      .addCase(removeTransaction.fulfilled, (state, action) => {
        state.operationLoading = false;

        state.items = state.items.filter(
          (transaction) => transaction.id !== action.payload,
        );
      })

      .addCase(removeTransaction.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload || "Unable to delete transaction.";
      });
  },
});

export const { clearTransactionError } = transactionSlice.actions;

export default transactionSlice.reducer;
