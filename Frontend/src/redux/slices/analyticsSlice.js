import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reportApi } from '../../api/reportApi';

const initialState = {
  reports: [],
  // Pre-seeded charts metrics data for visual premium dashboard display
  categoryMetrics: [
    { name: 'Flight Bookings', value: 5200, color: '#4a7bb5' },
    { name: 'Hotel Lodging', value: 3400, color: '#6d99cd' },
    { name: 'Meals & Dining', value: 1200, color: '#ccdcee' },
    { name: 'Cabs & Car Rental', value: 800, color: '#f43f5e' }
  ],
  monthlyTrendMetrics: [
    { month: 'Jan', count: 4, spend: 2800 },
    { month: 'Feb', count: 5, spend: 3200 },
    { month: 'Mar', count: 8, spend: 5400 },
    { month: 'Apr', count: 6, spend: 4100 },
    { month: 'May', count: 9, spend: 6800 }
  ],
  statusMetrics: [
    { name: 'Approved', value: 14, color: '#10b981' },
    { name: 'Draft', value: 5, color: '#6b7280' },
    { name: 'Submitted', value: 8, color: '#f59e0b' },
    { name: 'Completed', value: 19, color: '#3b82f6' }
  ],
  loading: false,
  error: null
};

export const fetchAllReports = createAsyncThunk(
  'analytics/fetchAllReports',
  async (_, { rejectWithValue }) => {
    try {
      return await reportApi.getAllReports();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch reports');
    }
  }
);

export const generateReport = createAsyncThunk(
  'analytics/generateReport',
  async ({ title, reportType, parameters }, { rejectWithValue, dispatch }) => {
    try {
      const data = await reportApi.generateReport(title, reportType, parameters);
      dispatch(fetchAllReports());
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to generate report');
    }
  }
);

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllReports.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllReports.fulfilled, (state, action) => {
        state.loading = false;
        state.reports = action.payload;
      })
      .addCase(fetchAllReports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export default analyticsSlice.reducer;
