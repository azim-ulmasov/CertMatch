import React, { useEffect, useRef } from 'react';
import { TechSpec } from '../types';

interface TechSpecsProps {
    isOpen: boolean;
    onClose: () => void;
}

const TECH_SPECS: TechSpec[] = [
    { feature: 'Conversational Voice App', model: 'Gemini Live (Multimodal Live API)', description: 'Real-time, low-latency voice interaction with interruption handling.', category: 'Audio' },
    { feature: 'Video Understanding', model: 'Gemini Live (Visual Stream)', description: 'Real-time video frame analysis via Multimodal Live API.', category: 'Video' },
    { feature: 'Audio Transcription', model: 'Gemini 2.5 Flash', description: 'High-speed transcription of uploaded audio files.', category: 'Audio' },
    { feature: 'AI Chatbot (Deep Reason)', model: 'Gemini 3 Pro', description: 'Complex reasoning for exam auditing and feedback reports.', category: 'Text' },
    { feature: 'AI Chatbot (Fast)', model: 'Gemini 2.5 Flash', description: 'Responsive chat for study partner personas.', category: 'Text' },
    { feature: 'Search Grounding', model: 'Gemini 2.5 Flash + Tools', description: 'Access to real-time exam trends and facts via Google Search.', category: 'Text' },
    { feature: 'Generate Speech', model: 'Gemini 2.5 Flash TTS', description: 'Natural sounding text-to-speech for podcast generation.', category: 'Audio' },
];

const TechSpecs: React.FC<TechSpecsProps> = ({ isOpen, onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        modalRef.current?.focus();
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="techspecs-title" ref={modalRef} tabIndex={-1}>
            <div className="bg-slate-800 border border-slate-700 w-full max-w-4xl rounded-2xl p-8 shadow-2xl relative flex flex-col max-h-[85vh]">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors focus:ring-2 focus:ring-indigo-500 rounded" aria-label="Close tech specs"><span aria-hidden="true">✕</span></button>
                
                <h3 id="techspecs-title" className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                    <span className="text-indigo-400 text-3xl">🛠️</span> 
                    Project Architecture
                </h3>
                <p className="text-slate-400 mb-6 text-sm">Powered by Google Gemini Models</p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pr-2 custom-scroll">
                    {TECH_SPECS.map((spec, idx) => (
                        <div key={idx} className="bg-slate-700/50 p-4 rounded-xl border border-slate-600 hover:border-indigo-500 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase 
                                    ${spec.category === 'Video' ? 'bg-red-900/50 text-red-300' : 
                                      spec.category === 'Audio' ? 'bg-teal-900/50 text-teal-300' : 
                                      'bg-blue-900/50 text-blue-300'}`}>
                                    {spec.category}
                                </span>
                            </div>
                            <h4 className="text-white font-bold mb-1">{spec.feature}</h4>
                            <div className="text-xs text-indigo-300 font-mono mb-2">{spec.model}</div>
                            <p className="text-slate-400 text-xs leading-relaxed">{spec.description}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-6 pt-6 border-t border-slate-700 text-center text-xs text-slate-500">
                    Submission for Google DeepMind Vibe Code with Gemini 3 Pro
                </div>
            </div>
        </div>
    );
};

export default TechSpecs;