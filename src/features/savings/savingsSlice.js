import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  createSavingsGoal,
  deleteSavingsGoal,
  getSavingsGoals,
  updateSavingsGoal,
} from "./savingsService";

export const fetchSavingsGoals = createAsyncThunk(
  "savings/fetchSavingsGoals",
  async (_, { rejectWithValue }) => {
    try {
      return await getSavingsGoals();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Unable to load savings goals.",
      );
    }
  },
);

export const addSavingsGoal = createAsyncThunk(
  "savings/addSavingsGoal",
  async (goalData, { rejectWithValue }) => {
    try {
      return await createSavingsGoal(goalData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Unable to create savings goal.",
      );
    }
  },
);

export const editSavingsGoal = createAsyncThunk(
  "savings/editSavingsGoal",
  async ({ goalId, goalData }, { rejectWithValue }) => {
    try {
      return await updateSavingsGoal(goalId, goalData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Unable to update savings goal.",
      );
    }
  },
);

export const removeSavingsGoal = createAsyncThunk(
  "savings/removeSavingsGoal",
  async (goalId, { rejectWithValue }) => {
    try {
      await deleteSavingsGoal(goalId);
      return goalId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Unable to delete savings goal.",
      );
    }
  },
);

const initialState = {
  savingsGoals: [],
  loading: false,
  operationLoading: false,
  error: null,
};

const savingsSlice = createSlice({
  name: "savings",
  initialState,
  reducers: {
    clearSavingsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSavingsGoals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSavingsGoals.fulfilled, (state, action) => {
        state.loading = false;
        state.savingsGoals = action.payload;
      })
      .addCase(fetchSavingsGoals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addSavingsGoal.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })
      .addCase(addSavingsGoal.fulfilled, (state, action) => {
        state.operationLoading = false;
        state.savingsGoals.push(action.payload);
      })
      .addCase(addSavingsGoal.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload;
      })
      .addCase(editSavingsGoal.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })
      .addCase(editSavingsGoal.fulfilled, (state, action) => {
        state.operationLoading = false;
        const index = state.savingsGoals.findIndex(
          (goal) => goal.id === action.payload.id,
        );
        if (index !== -1) state.savingsGoals[index] = action.payload;
      })
      .addCase(editSavingsGoal.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload;
      })
      .addCase(removeSavingsGoal.pending, (state) => {
        state.operationLoading = true;
        state.error = null;
      })
      .addCase(removeSavingsGoal.fulfilled, (state, action) => {
        state.operationLoading = false;
        state.savingsGoals = state.savingsGoals.filter(
          (goal) => goal.id !== action.payload,
        );
      })
      .addCase(removeSavingsGoal.rejected, (state, action) => {
        state.operationLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSavingsError } = savingsSlice.actions;
export default savingsSlice.reducer;
