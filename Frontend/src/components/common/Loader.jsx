import React from 'react';

const Loader = ({ fullScreen = false, message = 'Processing request...' }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/20 backdrop-blur-md">
        <div className="bg-white/80 p-8 rounded-2xl border border-white/50 shadow-glass flex flex-col items-center gap-4 animate-fade-in max-w-sm">
          <div className="relative flex items-center justify-center">
            {/* Double spinning rings */}
            <div className="w-12 h-12 rounded-full border-4 border-slate-100 border-t-brand-500 animate-spin" />
            <div className="w-8 h-8 rounded-full border-4 border-slate-100 border-b-brand-300 animate-spin absolute" style={{ animationDirection: 'reverse' }} />
          </div>
          <div className="text-center">
            <h4 className="text-sm font-semibold text-slate-800">{message}</h4>
            <p className="text-xs text-slate-400 mt-1">Please do not refresh the page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3">
      <div className="w-8 h-8 rounded-full border-3 border-slate-200 border-t-brand-500 animate-spin" />
      {message && <p className="text-xs text-slate-400 font-semibold">{message}</p>}
    </div>
  );
};

export default Loader;
