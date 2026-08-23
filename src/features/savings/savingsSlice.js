import {
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";

import {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
  getSavingsContributions,
  createSavingsContribution,
  deleteSavingsContribution,
} from "./savingsService";

/*
|--------------------------------------------------------------------------
| Initial State
|--------------------------------------------------------------------------
*/

const initialState = {
  savingsGoals: [],
  savingsContributions: [],

  loading: false,
  operationLoading: false,

  error: null,
};

/*
|--------------------------------------------------------------------------
| Fetch Savings Goals
|--------------------------------------------------------------------------
*/

export const fetchSavingsGoals = createAsyncThunk(
  "savings/fetchSavingsGoals",
  async (userId, { rejectWithValue }) => {
    try {
      return await getSavingsGoals(userId);
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to load savings goals."
      );
    }
  }
);

/*
|--------------------------------------------------------------------------
| Fetch Savings Contributions
|--------------------------------------------------------------------------
*/

export const fetchSavingsContributions =
  createAsyncThunk(
    "savings/fetchSavingsContributions",
    async (userId, { rejectWithValue }) => {
      try {
        return await getSavingsContributions(userId);
      } catch (error) {
        return rejectWithValue(
          error.message ||
            "Failed to load savings contributions."
        );
      }
    }
  );

/*
|--------------------------------------------------------------------------
| Create Goal
|--------------------------------------------------------------------------
*/

export const addSavingsGoal = createAsyncThunk(
  "savings/addSavingsGoal",
  async (goalData, { rejectWithValue }) => {
    try {
      return await createSavingsGoal(goalData);
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to create savings goal."
      );
    }
  }
);

/*
|--------------------------------------------------------------------------
| Update Goal
|--------------------------------------------------------------------------
*/

export const editSavingsGoal = createAsyncThunk(
  "savings/editSavingsGoal",
  async (
    { goalId, goalData },
    { rejectWithValue }
  ) => {
    try {
      return await updateSavingsGoal(
        goalId,
        goalData
      );
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to update savings goal."
      );
    }
  }
);

/*
|--------------------------------------------------------------------------
| Delete Goal
|--------------------------------------------------------------------------
*/

export const removeSavingsGoal = createAsyncThunk(
  "savings/removeSavingsGoal",
  async (goalId, { rejectWithValue }) => {
    try {
      return await deleteSavingsGoal(goalId);
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to delete savings goal."
      );
    }
  }
);

/*
|--------------------------------------------------------------------------
| Add Contribution
|--------------------------------------------------------------------------
*/

export const addSavingsContribution =
  createAsyncThunk(
    "savings/addSavingsContribution",
    async (
      contributionData,
      { rejectWithValue }
    ) => {
      try {
        return await createSavingsContribution(
          contributionData
        );
      } catch (error) {
        return rejectWithValue(
          error.message ||
            "Failed to add savings contribution."
        );
      }
    }
  );

/*
|--------------------------------------------------------------------------
| Delete Contribution
|--------------------------------------------------------------------------
*/

export const removeSavingsContribution =
  createAsyncThunk(
    "savings/removeSavingsContribution",
    async (
      contributionId,
      { rejectWithValue }
    ) => {
      try {
        return await deleteSavingsContribution(
          contributionId
        );
      } catch (error) {
        return rejectWithValue(
          error.message ||
            "Failed to delete savings contribution."
        );
      }
    }
  );

/*
|--------------------------------------------------------------------------
| Slice
|--------------------------------------------------------------------------
*/

const savingsSlice = createSlice({
  name: "savings",

  initialState,

  reducers: {
    clearSavingsError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    /*
    |--------------------------------------------------------------------------
    | Fetch Goals
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(
        fetchSavingsGoals.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchSavingsGoals.fulfilled,
        (state, action) => {
          state.loading = false;

          state.savingsGoals =
            Array.isArray(action.payload)
              ? action.payload
              : [];
        }
      )

      .addCase(
        fetchSavingsGoals.rejected,
        (state, action) => {
          state.loading = false;

          state.error =
            action.payload ||
            "Failed to load savings goals.";
        }
      );

    /*
    |--------------------------------------------------------------------------
    | Fetch Contributions
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(
        fetchSavingsContributions.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchSavingsContributions.fulfilled,
        (state, action) => {
          state.loading = false;

          state.savingsContributions =
            Array.isArray(action.payload)
              ? action.payload
              : [];
        }
      )

      .addCase(
        fetchSavingsContributions.rejected,
        (state, action) => {
          state.loading = false;

          state.error =
            action.payload ||
            "Failed to load savings contributions.";
        }
      );

    /*
    |--------------------------------------------------------------------------
    | Add Goal
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(
        addSavingsGoal.pending,
        (state) => {
          state.operationLoading = true;
          state.error = null;
        }
      )

      .addCase(
        addSavingsGoal.fulfilled,
        (state, action) => {
          state.operationLoading = false;

          state.savingsGoals.push(
            action.payload
          );
        }
      )

      .addCase(
        addSavingsGoal.rejected,
        (state, action) => {
          state.operationLoading = false;

          state.error =
            action.payload ||
            "Failed to create savings goal.";
        }
      );

    /*
    |--------------------------------------------------------------------------
    | Edit Goal
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(
        editSavingsGoal.pending,
        (state) => {
          state.operationLoading = true;
          state.error = null;
        }
      )

      .addCase(
        editSavingsGoal.fulfilled,
        (state, action) => {
          state.operationLoading = false;

          const index =
            state.savingsGoals.findIndex(
              (goal) =>
                String(goal.id) ===
                String(action.payload.id)
            );

          if (index !== -1) {
            state.savingsGoals[index] =
              action.payload;
          }
        }
      )

      .addCase(
        editSavingsGoal.rejected,
        (state, action) => {
          state.operationLoading = false;

          state.error =
            action.payload ||
            "Failed to update savings goal.";
        }
      );

    /*
    |--------------------------------------------------------------------------
    | Delete Goal
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(
        removeSavingsGoal.pending,
        (state) => {
          state.operationLoading = true;
          state.error = null;
        }
      )

      .addCase(
        removeSavingsGoal.fulfilled,
        (state, action) => {
          state.operationLoading = false;

          state.savingsGoals =
            state.savingsGoals.filter(
              (goal) =>
                String(goal.id) !==
                String(action.payload)
            );

          state.savingsContributions =
            state.savingsContributions.filter(
              (contribution) =>
                String(
                  contribution.goalId
                ) !== String(action.payload)
            );
        }
      )

      .addCase(
        removeSavingsGoal.rejected,
        (state, action) => {
          state.operationLoading = false;

          state.error =
            action.payload ||
            "Failed to delete savings goal.";
        }
      );

    /*
    |--------------------------------------------------------------------------
    | Add Contribution
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(
        addSavingsContribution.pending,
        (state) => {
          state.operationLoading = true;
          state.error = null;
        }
      )

      .addCase(
        addSavingsContribution.fulfilled,
        (state, action) => {
          state.operationLoading = false;

          state.savingsContributions.push(
            action.payload
          );
        }
      )

      .addCase(
        addSavingsContribution.rejected,
        (state, action) => {
          state.operationLoading = false;

          state.error =
            action.payload ||
            "Failed to add contribution.";
        }
      );

    /*
    |--------------------------------------------------------------------------
    | Delete Contribution
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(
        removeSavingsContribution.pending,
        (state) => {
          state.operationLoading = true;
          state.error = null;
        }
      )

      .addCase(
        removeSavingsContribution.fulfilled,
        (state, action) => {
          state.operationLoading = false;

          state.savingsContributions =
            state.savingsContributions.filter(
              (contribution) =>
                String(contribution.id) !==
                String(action.payload)
            );
        }
      )

      .addCase(
        removeSavingsContribution.rejected,
        (state, action) => {
          state.operationLoading = false;

          state.error =
            action.payload ||
            "Failed to delete contribution.";
        }
      );
  },
});

export const {
  clearSavingsError,
} = savingsSlice.actions;

export default savingsSlice.reducer;