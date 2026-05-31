import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { Compass, ShieldAlert, Key, UserCheck } from 'lucide-react';

import { loginUser, clearAuthError } from '../../redux/slices/authSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const LoginSchema = Yup.object().shape({
  username: Yup.string()
    .min(3, 'Username must be at least 3 characters')
    .required('Username is required'),
  password: Yup.string()
    .min(4, 'Password must be at least 4 characters')
    .required('Password is required'),
});

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate, dispatch]);

  const handleSubmit = (values) => {
    dispatch(loginUser(values))
      .unwrap()
      .then((data) => {
        toast.success(`Welcome back, ${data.name || data.username}!`);
        navigate('/');
      })
      .catch((err) => {
        toast.error(err || 'Failed to authenticate');
      });
  };

  // Helper presets for easy testing
  const presets = [
    { label: 'Employee (Venkatesh)', user: 'employee', role: 'EMPLOYEE' },
    { label: 'Manager (Sarah)', user: 'manager', role: 'APPROVING_MANAGER' },
    { label: 'Finance (John)', user: 'finance', role: 'FINANCE_EXECUTIVE' },
    { label: 'Travel Admin (Alex)', user: 'admin', role: 'TRAVEL_ADMIN' },
  ];

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 relative overflow-hidden bg-slate-900">
      {/* Background visual shapes */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/20 rounded-full filter blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full filter blur-3xl" />

      {/* Main card */}
      <div className="relative w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-glass flex flex-col gap-6 animate-fade-in text-white">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="p-3 bg-brand-500 rounded-2xl shadow-lg border border-brand-400">
            <Compass className="w-8 h-8 text-white animate-spin" style={{ animationDuration: '40s' }} />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent font-sans mt-2">
            JourneyPlus
          </h1>
          <p className="text-xs text-slate-400">Enterprise Corporate Travel & Expense</p>
        </div>

        {/* Auth Error Banner */}
        {error && (
          <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-300 flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Input Form */}
        <Formik
          initialValues={{ username: '', password: '' }}
          validationSchema={LoginSchema}
          onSubmit={handleSubmit}
        >
          {({ setFieldValue }) => (
            <Form className="space-y-4 text-slate-200">
              <Input
                label="Username"
                name="username"
                type="text"
                placeholder="Enter username"
                required
                className="bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/10"
              />

              <Input
                label="Password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                className="bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/10"
              />

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-slate-200 transition-colors">
                  <input type="checkbox" className="rounded bg-white/5 border-white/10" /> Remember me
                </label>
                <Link to="/forgot-password" className="text-brand-400 hover:text-brand-300 transition-colors font-semibold">
                  Forgot Password?
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full mt-4 bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
              >
                Sign In
              </Button>

              <div className="text-center text-xs text-slate-400 mt-4">
                Don't have an account?{' '}
                <Link to="/register" className="text-brand-400 hover:text-brand-300 transition-colors font-semibold">
                  Request Access
                </Link>
              </div>

              {/* Presets Widget */}
              <div className="border-t border-white/10 pt-4 mt-4">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider text-center mb-2 flex items-center justify-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" /> Quick Sandbox Presets
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {presets.map((preset) => (
                    <button
                      key={preset.user}
                      type="button"
                      onClick={() => {
                        setFieldValue('username', preset.user);
                        setFieldValue('password', 'password');
                        toast.info(`Populated preset for: ${preset.role}`);
                      }}
                      className="px-2 py-1.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-slate-300 hover:text-white border border-white/5 transition-all text-left truncate font-semibold"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default Login;
export { LoginSchema };
