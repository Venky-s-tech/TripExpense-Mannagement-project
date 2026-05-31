import React from 'react';
import { Compass, MoveLeft } from 'lucide-react';
import Button from '../components/common/Button';

const NotFound = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-slate-900 text-white relative overflow-hidden">
      {/* Background shapes */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full filter blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full filter blur-3xl" />

      <div className="relative text-center max-w-md bg-white/5 border border-white/10 rounded-3xl p-8 shadow-glass backdrop-blur-md flex flex-col items-center gap-5 animate-fade-in">
        <div className="p-4 bg-slate-800 text-brand-400 border border-slate-700 rounded-full shadow-lg">
          <Compass className="w-12 h-12 animate-pulse" />
        </div>
        
        <div>
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-brand-300 to-white bg-clip-text text-transparent font-sans">
            404
          </h1>
          <h3 className="text-lg font-bold text-slate-200 mt-2">Route Not Found</h3>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            The travel coordinate you attempted to explore doesn't exist, has been archived, or you have typed an incorrect URL.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => window.location.href = '/'}
          icon={MoveLeft}
          className="w-full mt-2 bg-brand-500 hover:bg-brand-600 border-brand-500"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
