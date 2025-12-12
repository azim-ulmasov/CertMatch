import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CertDatabase from './components/CertDatabase';
import LiveRoom from './components/LiveRoom';

function App() {
  const handleCertSelect = (name: string) => {
    // In a real app, this would route to the room with context
    const demoElement = document.getElementById('demo');
    if (demoElement) {
        demoElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Navbar />
      <main>
        <Hero />
        
        {/* STUDENT VALUE - 3 MODES */}
        <section id="benefits" className="py-20 bg-white border-y border-slate-200">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-slate-900">Adaptive Preparation Ecosystem</h2>
                    <p className="text-slate-500 mt-2">Tailored simulation environments designed to meet you at your exact stage of preparation.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    
                    {/* Mode 1: Learnpartner */}
                    <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 hover:border-teal-400 hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-teal-100 rounded-xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">🤝</div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">1. Collaborative Simulation</h3>
                        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                            <strong>The LearnPartner Mode</strong> simulates a collaborative peer environment. Engage in low-pressure, conversational practice with an adaptive AI specifically designed to build fluency and confidence through natural dialogue.
                        </p>
                        <div className="text-xs font-bold text-teal-700 uppercase tracking-wide">Best for: Fluency Building</div>
                    </div>

                    {/* Mode 2: Cert-Pilot */}
                    <div className="bg-slate-900 p-8 rounded-2xl border border-slate-700 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl font-black text-white">AI</div>
                        <div className="w-14 h-14 bg-indigo-600 rounded-xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform text-white">✈️</div>
                        <h3 className="text-xl font-bold text-white mb-3">2. High-Stakes Simulation</h3>
                        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                            <strong>The Cert-Pilot Mode</strong> exposes you to the industry's most advanced AI Examiner. Experience strict, role-specific scenarios (e.g., impatient patients, stern professors) to test your composure and precision under pressure.
                        </p>
                        <div className="text-xs font-bold text-indigo-400 uppercase tracking-wide">Best for: Mock Exams</div>
                    </div>

                    {/* Mode 3: AI Support */}
                    <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 hover:border-amber-400 hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">📈</div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">3. Forensic Audit</h3>
                        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                            <strong>The Audit Mode</strong> transforms every study session into actionable data. Our system analyzes transcript syntax, logic, and audio cues to provide a granular, examiner-level feedback report on your performance.
                        </p>
                        <div className="text-xs font-bold text-amber-700 uppercase tracking-wide">Best for: Deep Analysis</div>
                    </div>

                </div>
            </div>
        </section>

        {/* COMPARISON TABLE */}
        <section id="comparison" className="py-20 bg-slate-50 border-b border-slate-200">
            <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-slate-900">The Strategic Advantage</h2>
                    <p className="text-slate-500 mt-2 max-w-2xl mx-auto">
                        Why leading candidates choose AI-driven simulation over traditional methods.
                        CertMatch delivers a dynamic, data-driven feedback loop that static resources cannot match.
                    </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 shadow-lg bg-white">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-white">
                                <th className="p-4 w-1/4">Key Metric</th>
                                <th className="p-4 w-1/3 border-r border-slate-700 opacity-80">
                                    <span className="text-xs uppercase tracking-wider text-slate-400">Old-School Methods</span><br/>
                                    Tutors & Textbooks
                                </th>
                                <th className="p-4 w-1/3 bg-indigo-600 text-white font-bold">
                                    <span className="text-xs uppercase tracking-wider text-indigo-200">CertMatch AI</span><br/>
                                    Adaptive Intelligence
                                </th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            <tr className="border-b border-slate-100">
                                <td className="p-4 font-bold text-slate-700">Accessibility</td>
                                <td className="p-4 text-slate-500">Restricted (Appointment Based)</td>
                                <td className="p-4 text-indigo-900 font-bold">Always-On (24/7 Global Access)</td>
                            </tr>
                            <tr className="border-b border-slate-100 bg-slate-50">
                                <td className="p-4 font-bold text-slate-700">Cost Structure</td>
                                <td className="p-4 text-slate-500">High Variable Costs ($50+/hr)</td>
                                <td className="p-4 text-indigo-900 font-bold">Scalable Flat-Rate</td>
                            </tr>
                            <tr className="border-b border-slate-100">
                                <td className="p-4 font-bold text-slate-700">Feedback Latency</td>
                                <td className="p-4 text-slate-500">Delayed & Subjective</td>
                                <td className="p-4 text-indigo-900 font-bold">Instant & Quantitative</td>
                            </tr>
                            <tr className="border-b border-slate-100 bg-slate-50">
                                <td className="p-4 font-bold text-slate-700">Curriculum Dynamic</td>
                                <td className="p-4 text-slate-500">Static, Generalized Material</td>
                                <td className="p-4 text-indigo-900 font-bold">Generative, Adaptive Scenarios</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <CertDatabase onSelect={handleCertSelect} />
        <LiveRoom />
      </main>
      
      <footer className="bg-slate-900 text-slate-500 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 text-sm flex justify-between">
            <span>&copy; 2025 CertMatch.</span>
            <span>Powered by Gemini</span>
        </div>
      </footer>
    </div>
  );
}

export default App;