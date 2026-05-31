import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';

// Pages import
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import Dashboard from '../pages/dashboard/Dashboard';
import TripList from '../pages/trips/TripList';
import TripDetails from '../pages/trips/TripDetails';
import ExpenseList from '../pages/expenses/ExpenseList';
import AdvanceList from '../pages/advances/AdvanceList';
import PolicyList from '../pages/policies/PolicyList';
import Analytics from '../pages/reports/Analytics';
import NotFound from '../pages/NotFound';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Authentication routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected Enterprise Dashboard layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        
        {/* Trips Module */}
        <Route path="trips" element={<TripList />} />
        <Route path="trips/:id" element={<TripDetails />} />

        {/* Expenses Module */}
        <Route path="expenses" element={<ExpenseList />} />

        {/* Advance Module */}
        <Route path="advances" element={<AdvanceList />} />

        {/* Policies Module */}
        <Route path="policies" element={<PolicyList />} />

        {/* Analytics Module */}
        <Route path="analytics" element={<Analytics />} />
      </Route>

      {/* 404 Route */}
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
};

export default AppRoutes;
