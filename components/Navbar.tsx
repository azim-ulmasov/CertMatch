import React, { useState } from 'react';

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setIsMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleShare = () => {
      const link = window.location.href;
      if (navigator.share) {
          navigator.share({
              title: 'CertMatch AI',
              text: 'Join me on CertMatch for AI exam prep.',
              url: link
          }).catch(console.error);
      } else {
          navigator.clipboard.writeText(link);
          alert('Link copied to clipboard!');
      }
  };

  return (
    <nav className="fixed w-full z-50 glass-panel shadow-sm border-b border-white/50" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        <a href="#" className="flex items-center gap-3 cursor-pointer" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label="CertMatch - back to top">
          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/30">C</div>
          <span className="text-xl font-bold tracking-tight text-slate-900">CertMatch</span>
        </a>
        
        {/* Desktop Menu */}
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

        <div className="hidden md:flex items-center gap-4">
            <button 
                onClick={handleShare}
                className="text-slate-600 hover:text-indigo-600 transition-colors"
                title="Share App"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
            </button>
            <button 
                onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-slate-900 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
                Start Free Practice
            </button>
        </div>

        {/* Mobile Hamburger */}
        <div className="md:hidden flex items-center gap-4">
             <button onClick={handleShare} className="text-slate-800 p-2 focus:outline-none">
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
             </button>
             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-slate-800 p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded" aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen}>
                <span className="text-2xl" aria-hidden="true">{isMenuOpen ? '✕' : '☰'}</span>
             </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-slate-200 shadow-xl py-6 px-6 flex flex-col gap-6 animate-fade-in z-50">
             <button onClick={() => scrollToSection('benefits')} className="text-left text-slate-600 font-medium hover:text-indigo-600">Why Us</button>
             <button onClick={() => scrollToSection('comparison')} className="text-left text-slate-600 font-medium hover:text-indigo-600">Compare</button>
             <button onClick={() => scrollToSection('certs')} className="text-left text-slate-600 font-medium hover:text-indigo-600">Exams</button>
             <button onClick={() => scrollToSection('demo')} className="text-left text-indigo-600 font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                Try AI Live
             </button>
             <button 
                onClick={() => scrollToSection('demo')}
                className="bg-slate-900 text-white px-6 py-3 rounded-xl text-center font-bold shadow-lg"
             >
                Start Free Practice
             </button>
          </div>
      )}
    </nav>
  );
};

export default Navbar;