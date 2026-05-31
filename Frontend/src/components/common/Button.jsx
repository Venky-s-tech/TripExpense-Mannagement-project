import React from 'react';

const Button = ({
  children,
  type = 'button',
  variant = 'primary', // primary, secondary, danger, success, text
  size = 'md', // sm, md, lg
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) => {
  const baseStyle = 'inline-flex items-center justify-center gap-2 font-semibold font-sans rounded-lg transition-all duration-250 select-none outline-none';
  
  const variants = {
    primary: 'bg-brand-500 hover:bg-brand-600 text-white shadow-sm border border-brand-600 focus:ring-4 focus:ring-brand-100 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
    secondary: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm focus:ring-4 focus:ring-slate-100 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
    danger: 'bg-red-500 hover:bg-red-600 text-white shadow-sm border border-red-600 focus:ring-4 focus:ring-red-100 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
    success: 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm border border-emerald-600 focus:ring-4 focus:ring-emerald-100 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
    text: 'text-slate-600 hover:text-slate-900 bg-transparent hover:bg-slate-50 border border-transparent'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4.5 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base'
  };

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`
        ${baseStyle} 
        ${variants[variant]} 
        ${sizes[size]} 
        ${isDisabled ? 'opacity-55 cursor-not-allowed transform-none hover:transform-none hover:bg-inherit pointer-events-none' : ''} 
        ${className}
      `}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-1.5 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {!loading && Icon && <Icon className={`w-4 h-4 ${children ? '' : 'm-0'}`} />}
      {children}
    </button>
  );
};

export default Button;
