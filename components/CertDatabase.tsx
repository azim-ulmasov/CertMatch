
import React, { useState } from 'react';
import { CERT_DATA } from '../constants';
import { CertType } from '../types';
import { safeMarkdown } from '../services/sanitize';

interface CertDatabaseProps {
  onSelect: (name: string) => void;
}

const CertDatabase: React.FC<CertDatabaseProps> = ({ onSelect }) => {
  const [filter, setFilter] = useState<CertType | 'all'>('all');

  const filteredCerts = filter === 'all' ? CERT_DATA : CERT_DATA.filter(c => c.type === filter);

  return (
    <section id="certs" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Choose Your Path</h2>
                <p className="text-slate-500 mt-2">From Language Proficiency to Medical Licensing. We have you covered.</p>
            </div>
            <div className="flex gap-2 mt-4 md:mt-0">
                <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${filter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>All</button>
                <button onClick={() => setFilter('medical')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${filter === 'medical' ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-600'}`}>Medical</button>
                <button onClick={() => setFilter('language')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${filter === 'language' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'}`}>Language</button>
                <button onClick={() => setFilter('uni')} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${filter === 'uni' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-600'}`}>Uni/Biz</button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredCerts.map(cert => (
                <div key={cert.id} onClick={() => onSelect(cert.name)} className="group relative p-5 bg-slate-50 border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer">
                    <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-slate-800 group-hover:text-indigo-700 truncate pr-2">{cert.name}</h4>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase shrink-0 
                            ${cert.type === 'medical' ? 'bg-teal-100 text-teal-700' : 
                              cert.type === 'uni' ? 'bg-amber-100 text-amber-700' : 
                              'bg-indigo-100 text-indigo-700'}`}>
                            {cert.type}
                        </span>
                    </div>
                    <p className="text-xs text-slate-500">{cert.desc}</p>

                    {/* HOVER CARD / TOOLTIP */}
                    <div className="hidden group-hover:block absolute z-20 top-full left-0 w-full mt-2 p-4 bg-slate-900 text-white text-xs rounded-xl shadow-2xl animate-fade-in-up pointer-events-none">
                        <div className="absolute -top-1 left-8 w-2 h-2 bg-slate-900 rotate-45"></div>
                        <h5 className="font-bold text-indigo-400 mb-2 uppercase tracking-wide">Quick Facts</h5>
                        <div className="prose prose-invert prose-xs leading-relaxed" dangerouslySetInnerHTML={{ __html: safeMarkdown(cert.details || "") }}></div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default CertDatabase;
