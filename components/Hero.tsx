import React from 'react';

const Hero: React.FC = () => {
  const scrollToDemo = () => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
  const scrollToCerts = () => document.getElementById('certs')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="vision" className="pt-32 pb-20 relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl -top-20 left-1/2 -translate-x-1/2 -z-10"></div>

        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-8">
                <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                The Future of Exam Prep
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-tight">
                Stop Memorizing.<br />
                <span className="gradient-text">Start Simulating.</span>
            </h1>
            <p className="text-xl text-slate-500 max-w-3xl mx-auto mb-10 leading-relaxed">
                CertMatch is the premier AI-driven simulation network for IELTS, USMLE, and professional licensing. 
                Replace passive study with <strong>high-fidelity roleplays</strong>, receive instant <strong>forensic grading</strong>, and bridge your knowledge gaps with precision before exam day.
            </p>
            <div className="flex justify-center gap-4">
                <button onClick={scrollToDemo} className="bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold py-4 px-10 rounded-full shadow-xl shadow-indigo-200 transition-all transform hover:-translate-y-1">
                    Start AI Mock Exam
                </button>
                <button onClick={scrollToCerts} className="bg-white border border-slate-200 text-slate-700 text-lg font-bold py-4 px-10 rounded-full hover:bg-slate-50 transition-all">
                    Find My Exam
                </button>
            </div>
        </div>
    </section>
  );
};

export default Hero;