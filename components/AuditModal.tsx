import React from 'react';
import { marked } from 'marked';

interface AuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  result: string | null;
}

const AuditModal: React.FC<AuditModalProps> = ({ isOpen, onClose, isLoading, result }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 w-full max-w-2xl rounded-2xl p-8 shadow-2xl relative flex flex-col max-h-[85vh]">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors">✕</button>
        
        <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="text-emerald-400 text-3xl">📊</span> 
            Session Audit Report
            <span className="text-xs font-normal bg-indigo-900 text-indigo-300 px-2 py-1 rounded ml-2 border border-indigo-700">Gemini 3 Pro + Thinking</span>
        </h3>

        <div className="flex-1 overflow-y-auto pr-2 custom-scroll">
            {isLoading ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-4">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="text-indigo-400 text-sm animate-pulse">Thinking Budget: 32k Tokens Active...</div>
                </div>
            ) : (
                <div className="prose prose-invert prose-sm max-w-none">
                     <div dangerouslySetInnerHTML={{ __html: marked.parse(result || "No report generated.") }} />
                </div>
            )}
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700 flex justify-end">
            <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white text-sm font-medium mr-4">Close</button>
            <button className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-lg shadow-emerald-900/20 transition-all">
                Download PDF
            </button>
        </div>
      </div>
    </div>
  );
};

export default AuditModal;