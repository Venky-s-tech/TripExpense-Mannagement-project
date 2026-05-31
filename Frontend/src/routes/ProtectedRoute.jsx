import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShieldAlert } from 'lucide-react';
import Button from '../components/common/Button';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <div className="bg-white/80 backdrop-blur-md p-8 rounded-2xl border border-red-100 shadow-glass flex flex-col items-center text-center gap-4 max-w-md animate-fade-in">
          <div className="p-3.5 bg-red-50 text-red-500 border border-red-100 rounded-full">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Access Denied</h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">
              Your account role (<span className="font-semibold text-brand-600">{user?.role}</span>) does not have authorization to view this module.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => window.location.href = '/'}
            className="w-full mt-2"
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
