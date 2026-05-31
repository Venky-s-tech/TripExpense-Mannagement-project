import React from 'react';
import { useField } from 'formik';

const Select = ({ label, options = [], ...props }) => {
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
      <div className="relative">
        <select
          {...field}
          {...props}
          className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 outline-none appearance-none
            bg-white/60 focus:bg-white backdrop-blur-sm
            ${hasError 
              ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100' 
              : 'border-slate-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-50'
            }`}
        >
          <option value="" disabled>{props.placeholder || 'Select option'}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
          </svg>
        </div>
      </div>
      {hasError && (
        <div className="mt-1 text-xs text-red-500 flex items-center gap-1 animate-fade-in">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
          {meta.error}
        </div>
      )}
    </div>
  );
};

export default Select;
