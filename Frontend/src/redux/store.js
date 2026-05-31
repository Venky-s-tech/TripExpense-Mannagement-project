import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tripReducer from './slices/tripSlice';
import expenseReducer from './slices/expenseSlice';
import advanceReducer from './slices/advanceSlice';
import policyReducer from './slices/policySlice';
import notificationReducer from './slices/notificationSlice';
import analyticsReducer from './slices/analyticsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    trips: tripReducer,
    expenses: expenseReducer,
    advances: advanceReducer,
    policies: policyReducer,
    notifications: notificationReducer,
    analytics: analyticsReducer
  }
});
export default store;
