import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { advanceApi } from '../../api/advanceApi';

const initialState = {
  advances: [],
  selectedAdvance: null,
  loading: false,
  actionLoading: false,
  error: null
};

export const fetchMyAdvances = createAsyncThunk(
  'advances/fetchMyAdvances',
  async (_, { rejectWithValue }) => {
    try {
      return await advanceApi.getMyAdvances();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch advances');
    }
  }
);

export const createAdvanceRequest = createAsyncThunk(
  'advances/createAdvance',
  async ({ tripRequestId, advanceData }, { rejectWithValue }) => {
    try {
      return await advanceApi.createAdvance(tripRequestId, advanceData);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to request advance cash');
    }
  }
);

export const approveAdvanceRequest = createAsyncThunk(
  'advances/approveAdvance',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const data = await advanceApi.approveAdvance(id);
      dispatch(fetchMyAdvances());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to approve advance request');
    }
  }
);

export const disburseAdvanceRequest = createAsyncThunk(
  'advances/disburseAdvance',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const data = await advanceApi.disburseAdvance(id);
      dispatch(fetchMyAdvances());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to disburse advance cash');
    }
  }
);

export const settleAdvanceRequest = createAsyncThunk(
  'advances/settleAdvance',
  async ({ id, settlementData }, { rejectWithValue, dispatch }) => {
    try {
      const data = await advanceApi.settleAdvance(id, settlementData);
      dispatch(fetchMyAdvances());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to settle advance');
    }
  }
);

export const forfeitAdvanceRequest = createAsyncThunk(
  'advances/forfeitAdvance',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const data = await advanceApi.forfeitAdvance(id);
      dispatch(fetchMyAdvances());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to forfeit advance');
    }
  }
);

const advanceSlice = createSlice({
  name: 'advances',
  initialState,
  reducers: {
    clearAdvanceError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyAdvances.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyAdvances.fulfilled, (state, action) => {
        state.loading = false;
        state.advances = action.payload;
      })
      .addCase(fetchMyAdvances.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending') && action.type.startsWith('advances/approve') || action.type.startsWith('advances/disburse') || action.type.startsWith('advances/settle') || action.type.startsWith('advances/create'),
        (state) => {
          state.actionLoading = true;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/fulfilled') && action.type.startsWith('advances/approve') || action.type.startsWith('advances/disburse') || action.type.startsWith('advances/settle') || action.type.startsWith('advances/create'),
        (state) => {
          state.actionLoading = false;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected') && action.type.startsWith('advances/approve') || action.type.startsWith('advances/disburse') || action.type.startsWith('advances/settle') || action.type.startsWith('advances/create'),
        (state, action) => {
          state.actionLoading = false;
          state.error = action.payload;
        }
      );
  }
});

export const { clearAdvanceError } = advanceSlice.actions;
export default advanceSlice.reducer;
