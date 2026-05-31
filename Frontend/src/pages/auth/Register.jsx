import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { Compass, ShieldAlert } from 'lucide-react';

import { registerUser } from '../../redux/slices/authSlice';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';

const RegisterSchema = Yup.object().shape({
  username: Yup.string()
    .min(3, 'Username must be at least 3 characters')
    .max(50)
    .required('Username is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  name: Yup.string()
    .min(2, 'FullName must be at least 2 characters')
    .required('Full Name is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  role: Yup.string()
    .required('Security Role is required')
});

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = (values) => {
    dispatch(registerUser(values))
      .unwrap()
      .then(() => {
        toast.success('Registration request submitted! Please log in.');
        navigate('/login');
      })
      .catch((err) => {
        toast.error(err || 'Registration failed');
      });
  };

  const roleOptions = [
    { label: 'Employee / Traveler', value: 'EMPLOYEE' },
    { label: 'Approving Manager', value: 'APPROVING_MANAGER' },
    { label: 'Finance Executive', value: 'FINANCE_EXECUTIVE' },
    { label: 'Compliance Officer', value: 'COMPLIANCE_OFFICER' },
    { label: 'Travel Desk Coordinator', value: 'TRAVEL_DESK_COORDINATOR' },
    { label: 'Travel Admin', value: 'TRAVEL_ADMIN' }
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
            Request Travel Access
          </h1>
          <p className="text-xs text-slate-400">Register in JourneyPlus Identity System</p>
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
          initialValues={{ username: '', password: '', name: '', email: '', role: 'EMPLOYEE' }}
          validationSchema={RegisterSchema}
          onSubmit={handleSubmit}
        >
          {() => (
            <Form className="space-y-3.5 text-slate-200">
              <Input
                label="Full Name"
                name="name"
                type="text"
                placeholder="Enter Full Name"
                required
                className="bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/10"
              />

              <Input
                label="Corporate Email"
                name="email"
                type="email"
                placeholder="email@company.com"
                required
                className="bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/10"
              />

              <Input
                label="Account Username"
                name="username"
                type="text"
                placeholder="Select unique username"
                required
                className="bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/10"
              />

              <Input
                label="Account Password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                className="bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/10"
              />

              <Select
                label="Corporate Role"
                name="role"
                options={roleOptions}
                required
                className="bg-slate-800 border-white/10 text-slate-200"
              />

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full mt-4 bg-brand-500 hover:bg-brand-600 border-brand-500 text-white"
              >
                Create Account
              </Button>

              <div className="text-center text-xs text-slate-400 mt-2">
                Already have an account?{' '}
                <Link to="/login" className="text-brand-400 hover:text-brand-300 transition-colors font-semibold">
                  Sign In
                </Link>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default Register;
export { RegisterSchema };
