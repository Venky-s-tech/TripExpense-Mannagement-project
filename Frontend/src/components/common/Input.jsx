import React from 'react';
import { useField } from 'formik';

const Input = ({ label, ...props }) => {
  const [field, meta] = useField(props);
  const hasError = meta.touched && meta.error;

  return (
    <div className="mb-4">
      {label && (
        <label 
          htmlFor={props.id || props.name} 
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          {label} {props.required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        {...field}
        {...props}
        className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 outline-none
          bg-white/60 focus:bg-white backdrop-blur-sm
          ${hasError 
            ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100' 
            : 'border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-50'
          }`}
      />
      {hasError && (
        <div className="mt-1 text-xs text-red-500 flex items-center gap-1 animate-fade-in">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
          {meta.error}
        </div>
      )}
    </div>
  );
};

export default Input;
