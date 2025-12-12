import React, { useRef, useState, useEffect } from 'react';
import { base64ToUint8Array, createWavBlob } from '../services/audioUtils';

interface AudioOverviewPlayerProps {
    audioData: string | null; // Base64 PCM
    topic: string;
    transcript?: string;
    onClose: () => void;
    isLoading: boolean;
}

const AudioOverviewPlayer: React.FC<AudioOverviewPlayerProps> = ({ audioData, topic, transcript, onClose, isLoading }) => {
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [showTranscript, setShowTranscript] = useState(false);

    // Effect to handle audio loading
    useEffect(() => {
        if (audioData) {
            // Convert Gemini raw PCM (Int16) to WAV for browser playback
            try {
                const rawBytes = base64ToUint8Array(audioData);
                const int16Data = new Int16Array(rawBytes.buffer);
                const wavBlob = createWavBlob(int16Data, 24000); // 24kHz is default for Flash TTS
                const url = URL.createObjectURL(wavBlob);
                setAudioUrl(url);
            } catch (e) {
                console.error("Failed to encode WAV", e);
            }
        }

        return () => {
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl);
            }
        };
    }, [audioData]);

    return (
        <div className="absolute inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 backdrop-blur-md animate-fade-in">
            <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-white bg-slate-800 p-2 rounded-full transition-colors z-20">
                ✕ Close
            </button>

            <div className="w-full max-w-4xl h-full flex flex-col items-center justify-center relative">
                
                <div className="text-center mb-8">
                    <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold tracking-wider mb-4">
                        AUDIO OVERVIEW • DEEP DIVE
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                        {topic}
                    </h2>
                    <p className="text-slate-400">AI Hosts 'Alex' & 'Jamie' are discussing your source.</p>
                </div>

                <div className="flex gap-8 w-full h-[500px]">
                    {/* VISUALIZER & CONTROLS (Left Side) */}
                    <div className={`flex-1 flex flex-col items-center justify-center transition-all ${showTranscript ? 'w-1/2' : 'w-full'}`}>
                         {/* VISUALIZER */}
                        <div className="flex justify-center items-center gap-12 mb-12 relative h-48">
                            <div className="relative group">
                                <div className={`absolute inset-0 bg-indigo-500 rounded-full blur-2xl opacity-20`}></div>
                                <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-indigo-500 flex items-center justify-center relative z-10 shadow-2xl">
                                    <span className="text-3xl">👨‍💻</span>
                                </div>
                                <div className="absolute -bottom-8 left-0 right-0 text-center text-xs font-bold text-indigo-400 uppercase tracking-widest">Alex</div>
                            </div>
                            
                            {/* Static Pulse Line */}
                            <div className="w-20 h-1 bg-gradient-to-r from-indigo-500 to-teal-500 rounded-full opacity-50"></div>

                            <div className="relative group">
                                <div className={`absolute inset-0 bg-teal-500 rounded-full blur-2xl opacity-20`}></div>
                                <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-teal-500 flex items-center justify-center relative z-10 shadow-2xl">
                                    <span className="text-3xl">👩‍🔬</span>
                                </div>
                                <div className="absolute -bottom-8 left-0 right-0 text-center text-xs font-bold text-teal-400 uppercase tracking-widest">Jamie</div>
                            </div>
                        </div>

                         {isLoading ? (
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                                <p className="text-sm text-indigo-300 animate-pulse">Generating script & synthesizing voices...</p>
                            </div>
                        ) : (
                            <div className="w-full max-w-md flex flex-col items-center gap-6">
                                {audioUrl && (
                                    <audio 
                                        ref={audioRef} 
                                        src={audioUrl} 
                                        controls 
                                        autoPlay 
                                        className="w-full"
                                    />
                                )}
                                <button 
                                    onClick={() => setShowTranscript(!showTranscript)}
                                    className="text-xs text-slate-400 hover:text-white underline"
                                >
                                    {showTranscript ? "Hide Transcript" : "View Transcript"}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* TRANSCRIPT VIEW (Right Side - Toggleable) */}
                    {showTranscript && !isLoading && transcript && (
                        <div className="w-1/2 bg-slate-800/50 rounded-2xl border border-slate-700 p-6 overflow-hidden flex flex-col animate-fade-in-right">
                             <h3 className="text-sm font-bold text-white mb-4 border-b border-slate-700 pb-2">Full Transcript</h3>
                             <div className="flex-1 overflow-y-auto custom-scroll space-y-4 pr-2">
                                {transcript.split('\n').map((line, i) => {
                                    if (!line.trim()) return null;
                                    const [speaker, ...text] = line.split(':');
                                    const isAlex = speaker.trim().includes('Alex');
                                    return (
                                        <div key={i} className={`flex flex-col ${isAlex ? 'items-start' : 'items-end'}`}>
                                            <span className={`text-[10px] font-bold mb-1 ${isAlex ? 'text-indigo-400' : 'text-teal-400'}`}>{speaker}</span>
                                            <p className={`text-xs p-3 rounded-lg max-w-[90%] ${isAlex ? 'bg-slate-700 text-slate-200 rounded-tl-none' : 'bg-slate-700/50 text-slate-300 rounded-tr-none'}`}>
                                                {text.join(':')}
                                            </p>
                                        </div>
                                    );
                                })}
                             </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AudioOverviewPlayer;