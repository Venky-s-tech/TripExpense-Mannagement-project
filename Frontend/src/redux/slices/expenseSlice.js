import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { expenseApi } from '../../api/expenseApi';

const initialState = {
  claims: [],
  selectedClaim: null,
  claimLines: [],
  loading: false,
  actionLoading: false,
  error: null
};

export const fetchMyClaims = createAsyncThunk(
  'expenses/fetchMyClaims',
  async (_, { rejectWithValue }) => {
    try {
      return await expenseApi.getMyClaims();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch expense claims');
    }
  }
);

export const fetchClaimById = createAsyncThunk(
  'expenses/fetchClaimById',
  async (claimId, { rejectWithValue }) => {
    try {
      return await expenseApi.getClaim(claimId);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch claim details');
    }
  }
);

export const createExpenseClaim = createAsyncThunk(
  'expenses/createExpenseClaim',
  async ({ tripRequestId, claimData }, { rejectWithValue }) => {
    try {
      return await expenseApi.createClaim(tripRequestId, claimData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create expense claim');
    }
  }
);

export const submitExpenseClaim = createAsyncThunk(
  'expenses/submitExpenseClaim',
  async (claimId, { rejectWithValue, dispatch }) => {
    try {
      const data = await expenseApi.submitClaim(claimId);
      dispatch(fetchMyClaims());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to submit claim');
    }
  }
);

export const approveExpenseClaim = createAsyncThunk(
  'expenses/approveExpenseClaim',
  async ({ claimId, comments }, { rejectWithValue, dispatch }) => {
    try {
      const data = await expenseApi.approveClaim(claimId, comments);
      dispatch(fetchMyClaims());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to approve expense claim');
    }
  }
);

export const rejectExpenseClaim = createAsyncThunk(
  'expenses/rejectExpenseClaim',
  async ({ claimId, comments }, { rejectWithValue, dispatch }) => {
    try {
      const data = await expenseApi.rejectClaim(claimId, comments);
      dispatch(fetchMyClaims());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to reject expense claim');
    }
  }
);

export const disburseReimbursement = createAsyncThunk(
  'expenses/disburseReimbursement',
  async ({ claimId, details }, { rejectWithValue, dispatch }) => {
    try {
      const data = await expenseApi.reimburseClaim(claimId, details);
      dispatch(fetchMyClaims());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to process payout');
    }
  }
);

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    clearExpenseError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // My claims
      .addCase(fetchMyClaims.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyClaims.fulfilled, (state, action) => {
        state.loading = false;
        state.claims = action.payload;
      })
      .addCase(fetchMyClaims.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Claim Detail
      .addCase(fetchClaimById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClaimById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedClaim = action.payload;
        state.claimLines = action.payload.lines || [];
      })
      .addCase(fetchClaimById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Action state markers
      .addMatcher(
        (action) => action.type.endsWith('/pending') && action.type.startsWith('expenses/create') || action.type.startsWith('expenses/submit') || action.type.startsWith('expenses/disburse'),
        (state) => {
          state.actionLoading = true;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/fulfilled') && action.type.startsWith('expenses/create') || action.type.startsWith('expenses/submit') || action.type.startsWith('expenses/disburse'),
        (state) => {
          state.actionLoading = false;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected') && action.type.startsWith('expenses/create') || action.type.startsWith('expenses/submit') || action.type.startsWith('expenses/disburse'),
        (state, action) => {
          state.actionLoading = false;
          state.error = action.payload;
        }
      );
  }
});

export const { clearExpenseError } = expenseSlice.actions;
export default expenseSlice.reducer;
