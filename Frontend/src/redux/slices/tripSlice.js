import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { tripApi } from '../../api/tripApi';

const initialState = {
  trips: [],
  pendingApprovals: [],
  selectedTrip: null,
  loading: false,
  actionLoading: false,
  error: null
};

export const fetchMyTrips = createAsyncThunk(
  'trips/fetchMyTrips',
  async (_, { rejectWithValue }) => {
    try {
      return await tripApi.getMyTrips();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch trips');
    }
  }
);

export const fetchPendingApprovals = createAsyncThunk(
  'trips/fetchPendingApprovals',
  async (_, { rejectWithValue }) => {
    try {
      return await tripApi.getPendingApprovals();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch pending approvals');
    }
  }
);

export const fetchTripById = createAsyncThunk(
  'trips/fetchTripById',
  async (id, { rejectWithValue }) => {
    try {
      return await tripApi.getTrip(id);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch trip details');
    }
  }
);

export const createTripRequest = createAsyncThunk(
  'trips/createTripRequest',
  async (payload, { rejectWithValue }) => {
    try {
      return await tripApi.createTrip(payload);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create trip request');
    }
  }
);

export const submitTripRequest = createAsyncThunk(
  'trips/submitTripRequest',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const data = await tripApi.submitTrip(id);
      dispatch(fetchMyTrips());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to submit trip request');
    }
  }
);

export const approveTripRequest = createAsyncThunk(
  'trips/approveTripRequest',
  async ({ id, comments }, { rejectWithValue, dispatch }) => {
    try {
      const data = await tripApi.approveTrip(id, comments);
      dispatch(fetchPendingApprovals());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to approve trip');
    }
  }
);

export const rejectTripRequest = createAsyncThunk(
  'trips/rejectTripRequest',
  async ({ id, comments }, { rejectWithValue, dispatch }) => {
    try {
      const data = await tripApi.rejectTrip(id, comments);
      dispatch(fetchPendingApprovals());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to reject trip');
    }
  }
);

export const cancelTripRequest = createAsyncThunk(
  'trips/cancelTripRequest',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const data = await tripApi.cancelTrip(id);
      dispatch(fetchMyTrips());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to cancel trip');
    }
  }
);

const tripSlice = createSlice({
  name: 'trips',
  initialState,
  reducers: {
    clearTripError: (state) => {
      state.error = null;
    },
    selectTrip: (state, action) => {
      state.selectedTrip = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch My Trips
      .addCase(fetchMyTrips.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyTrips.fulfilled, (state, action) => {
        state.loading = false;
        state.trips = action.payload;
      })
      .addCase(fetchMyTrips.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Pending Approvals
      .addCase(fetchPendingApprovals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingApprovals.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingApprovals = action.payload;
      })
      .addCase(fetchPendingApprovals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Single Trip
      .addCase(fetchTripById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTripById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedTrip = action.payload;
      })
      .addCase(fetchTripById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Actions loading state
      .addMatcher(
        (action) => action.type.endsWith('/pending') && action.type.startsWith('trips/submit') || action.type.startsWith('trips/approve') || action.type.startsWith('trips/reject') || action.type.startsWith('trips/create'),
        (state) => {
          state.actionLoading = true;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/fulfilled') && action.type.startsWith('trips/submit') || action.type.startsWith('trips/approve') || action.type.startsWith('trips/reject') || action.type.startsWith('trips/create'),
        (state) => {
          state.actionLoading = false;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected') && action.type.startsWith('trips/submit') || action.type.startsWith('trips/approve') || action.type.startsWith('trips/reject') || action.type.startsWith('trips/create'),
        (state, action) => {
          state.actionLoading = false;
          state.error = action.payload;
        }
      );
  }
});

export const { clearTripError, selectTrip } = tripSlice.actions;
export default tripSlice.reducer;
