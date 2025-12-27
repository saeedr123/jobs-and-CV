
import React from 'react';
import { Sparkles, Bug } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  showDebug: boolean;
  setShowDebug: (show: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ onReset, showDebug, setShowDebug }) => {
  return (
    <header className="bg-white border-b border-slate-200 py-4 sticky top-0 z-50 print:hidden">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={onReset}
        >
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-lg shadow-indigo-100">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
            CareerGenie AI
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-4">
          <button 
            onClick={() => setShowDebug(!showDebug)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${showDebug ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 shadow-inner' : 'bg-slate-50 text-slate-400 hover:text-slate-600 border border-transparent'}`}
          >
            <Bug className="w-3.5 h-3.5" />
            Debug {showDebug ? 'ON' : 'OFF'}
          </button>
          <div className="w-px h-6 bg-slate-200 mx-2" />
          <a href="#" className="text-sm font-medium text-slate-600 hover:text-indigo-600">How it works</a>
          <button className="bg-slate-900 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors">
            Get Pro Tips
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
