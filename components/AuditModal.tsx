import React, { useState, useEffect, useRef } from 'react';
import { safeMarkdown } from '../services/sanitize';

interface AuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  result: string | null;
}

const AuditModal: React.FC<AuditModalProps> = ({ isOpen, onClose, isLoading, result }) => {
  const [copySuccess, setCopySuccess] = useState(false);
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

  const handleCopy = () => {
    if (result) {
        navigator.clipboard.writeText(result).then(() => {
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        });
    }
  };

  const handleDownload = () => {
    if (!result) return;
    // Downloading as Markdown/Text is quicker and more reliable client-side than PDF generation
    const blob = new Blob([result], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CertMatch-Audit-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="absolute inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="audit-modal-title" ref={modalRef} tabIndex={-1}>
      <div className="bg-slate-800 border border-slate-700 w-full max-w-2xl rounded-2xl p-8 shadow-2xl relative flex flex-col max-h-[85vh]">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors focus:ring-2 focus:ring-indigo-500 rounded" aria-label="Close audit report"><span aria-hidden="true">✕</span></button>
        
        <h3 id="audit-modal-title" className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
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
                // Used prose-custom class defined in index.html to strictly enforce white/light text
                <div className="prose prose-invert prose-custom prose-sm max-w-none">
                     <div dangerouslySetInnerHTML={{ __html: safeMarkdown(result || "No report generated.") }} />
                </div>
            )}
        </div>

        <div className="mt-6 pt-6 border-t border-slate-700 flex justify-between items-center">
            <div className="text-xs text-slate-500 hidden sm:block">
                Generated via Gemini 3 Pro
            </div>
            <div className="flex gap-3 w-full sm:w-auto justify-end">
                <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white text-sm font-medium">Close</button>
                
                {/* Copy for Google Docs Button */}
                <button 
                    onClick={handleCopy} 
                    className={`px-4 py-2 border border-slate-600 hover:bg-slate-700 text-white font-bold rounded-lg text-sm transition-all flex items-center gap-2 ${copySuccess ? 'border-green-500 text-green-400' : ''}`}
                    title="Copy to clipboard for Google Docs"
                >
                    {copySuccess ? '✓ Copied' : '📋 Copy for Docs'}
                </button>

                {/* Download Text File Button */}
                <button 
                    onClick={handleDownload} 
                    className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-lg shadow-emerald-900/20 transition-all flex items-center gap-2"
                >
                    <span>⬇️</span> Save Report
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AuditModal;