import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { Compass, CheckCircle } from 'lucide-react';

import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const ForgotSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
});

const ForgotPassword = () => {
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (values) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      toast.success('Password reset link sent to your email.');
    }, 1500);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 relative overflow-hidden bg-slate-900">
      {/* Background shapes */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/20 rounded-full filter blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full filter blur-3xl" />

      {/* Main card */}
      <div className="relative w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-glass flex flex-col gap-6 animate-fade-in text-white text-center">
        {/* Brand header */}
        <div className="flex flex-col items-center gap-2">
          <div className="p-3 bg-brand-500 rounded-2xl shadow-lg border border-brand-400">
            <Compass className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent mt-2">
            Recover Password
          </h1>
          <p className="text-xs text-slate-400">Reset your organizational travel account password</p>
        </div>

        {!success ? (
          <Formik
            initialValues={{ email: '' }}
            validationSchema={ForgotSchema}
            onSubmit={handleSubmit}
          >
            {() => (
              <Form className="space-y-4 text-left text-slate-200">
                <p className="text-xs text-slate-400 leading-relaxed text-center mb-2">
                  Enter your registered corporate email address, and we will send you instructions to reset your password.
                </p>

                <Input
                  label="Corporate Email Address"
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  required
                  className="bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/10"
                />

                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  className="w-full bg-brand-500 hover:bg-brand-600 border-brand-500 text-white mt-4"
                >
                  Send Reset Instructions
                </Button>

                <div className="text-center text-xs text-slate-400 mt-2">
                  Remembered credentials?{' '}
                  <Link to="/login" className="text-brand-400 hover:text-brand-300 transition-colors font-semibold">
                    Sign In
                  </Link>
                </div>
              </Form>
            )}
          </Formik>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-center text-green-400">
              <CheckCircle className="w-12 h-12" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-200">Email Dispatched</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-2">
                We have emailed a secure password reset link. Please check your inbox and click the link to configure a new password.
              </p>
            </div>
            <Link to="/login" className="block w-full">
              <Button variant="secondary" className="w-full text-slate-700">
                Back to Login
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
export { ForgotSchema };
