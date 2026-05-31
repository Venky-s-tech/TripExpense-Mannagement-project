import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { policyApi } from '../../api/policyApi';

const initialState = {
  policies: [],
  cityTiers: [],
  activePolicy: null,
  loading: false,
  error: null
};

export const fetchAllPolicies = createAsyncThunk(
  'policies/fetchAllPolicies',
  async (_, { rejectWithValue }) => {
    try {
      return await policyApi.getAllPolicies();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch policies');
    }
  }
);

export const fetchCityTiers = createAsyncThunk(
  'policies/fetchCityTiers',
  async (_, { rejectWithValue }) => {
    try {
      return await policyApi.getCityTiers();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch city tiers');
    }
  }
);

export const fetchPolicyByRole = createAsyncThunk(
  'policies/fetchPolicyByRole',
  async (role, { rejectWithValue }) => {
    try {
      return await policyApi.getPolicyByRole(role);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch policy for role');
    }
  }
);

const policySlice = createSlice({
  name: 'policies',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllPolicies.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllPolicies.fulfilled, (state, action) => {
        state.loading = false;
        state.policies = action.payload;
      })
      .addCase(fetchAllPolicies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCityTiers.fulfilled, (state, action) => {
        state.cityTiers = action.payload;
      })
      .addCase(fetchPolicyByRole.fulfilled, (state, action) => {
        state.activePolicy = action.payload;
      });
  }
});

export default policySlice.reducer;
