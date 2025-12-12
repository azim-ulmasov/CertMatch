import React from 'react';

const Navbar: React.FC = () => {
  return (
    <nav className="fixed w-full z-50 glass-panel shadow-sm border-b border-white/50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/30">C</div>
          <span className="text-xl font-bold tracking-tight text-slate-900">CertMatch</span>
        </div>
        
        <div className="hidden md:flex space-x-8 items-center text-sm font-medium text-slate-600">
          <a href="#benefits" className="hover:text-slate-900 transition-colors">Why Us</a>
          <a href="#comparison" className="hover:text-slate-900 transition-colors">Compare</a>
          <a href="#certs" className="hover:text-slate-900 transition-colors">Exams</a>
          <a href="#demo" className="text-indigo-600 font-bold flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            Try AI Live
          </a>
        </div>

        <button className="bg-slate-900 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
          Start Free Practice
        </button>
      </div>
    </nav>
  );
};

export default Navbar;