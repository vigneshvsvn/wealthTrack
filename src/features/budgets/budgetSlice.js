import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getBudgets,
  addBudget,
  editBudget,
  deleteBudget,
} from "./budgetService";

export const fetchBudgets = createAsyncThunk(
  "budgets/fetchBudgets",
  async (userId, { rejectWithValue }) => {
    try {
      return await getBudgets(userId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Unable to load budgets."
      );
    }
  }
);

export const createBudget = createAsyncThunk(
  "budgets/createBudget",
  async (budgetData, { rejectWithValue }) => {
    try {
      return await addBudget(budgetData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Unable to create budget."
      );
    }
  }
);

export const updateBudget = createAsyncThunk(
  "budgets/updateBudget",
  async ({ budgetId, budgetData }, { rejectWithValue }) => {
    try {
      return await editBudget(budgetId, budgetData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Unable to update budget."
      );
    }
  }
);

export const removeBudget = createAsyncThunk(
  "budgets/removeBudget",
  async (budgetId, { rejectWithValue }) => {
    try {
      await deleteBudget(budgetId);

      return budgetId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Unable to delete budget."
      );
    }
  }
);

const initialState = {
  budgets: [],
  loading: false,
  operationLoading: false,
  error: null,
};

const budgetSlice = createSlice({
  name: "budgets",

  initialState,

  reducers: {
    clearBudgetError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH
      .addCase(fetchBudgets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.loading = false;
        state.budgets = action.payload;
      })

      .addCase(fetchBudgets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // CREATE
      .addCase(createBudget.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })

      .addCase(createBudget.fulfilled, (state, action) => {
        state.operationLoading = false;
        state.budgets.push(action.payload);
      })

      .addCase(createBudget.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload;
      })

      // UPDATE
      .addCase(updateBudget.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })

      .addCase(updateBudget.fulfilled, (state, action) => {
        state.operationLoading = false;

        const index = state.budgets.findIndex(
          (budget) => budget.id === action.payload.id
        );

        if (index !== -1) {
          state.budgets[index] = action.payload;
        }
      })

      .addCase(updateBudget.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload;
      })

      // DELETE
      .addCase(removeBudget.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })

      .addCase(removeBudget.fulfilled, (state, action) => {
        state.operationLoading = false;

        state.budgets = state.budgets.filter(
          (budget) => budget.id !== action.payload
        );
      })

      .addCase(removeBudget.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearBudgetError } = budgetSlice.actions;

export default budgetSlice.reducer;