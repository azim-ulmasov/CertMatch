
import React, { useState, useRef, useEffect } from 'react';
import { generateMockPrompt, gradeMockSubmission, generateSpeech, transcribeAudioFile } from '../services/geminiService';
import { safeMarkdown } from '../services/sanitize';
import { ExamContext } from '../types';

interface MockSuiteProps {
    activeContext: ExamContext;
    className?: string;
}

type ModuleType = 'speaking' | 'writing' | 'reading';

const MockSuite: React.FC<MockSuiteProps> = ({ activeContext, className }) => {
    const [activeModule, setActiveModule] = useState<ModuleType | null>(null);
    const [loading, setLoading] = useState(false);
    
    // Test Data
    const [prompt, setPrompt] = useState<string | null>(null);
    const [submission, setSubmission] = useState('');
    const [feedback, setFeedback] = useState<string | null>(null);

    // Audio Recording State
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    // Reset when context changes
    useEffect(() => {
        resetTest();
    }, [activeContext]);

    const resetTest = () => {
        setActiveModule(null);
        setPrompt(null);
        setSubmission('');
        setFeedback(null);
        setIsRecording(false);
    };

    const startTest = async (module: ModuleType) => {
        setActiveModule(module);
        setLoading(true);
        // Pass the actual activeContext (e.g., USMLE, MBA) instead of defaulting to IELTS
        const promptText = await generateMockPrompt(module, activeContext);
        setPrompt(promptText);
        setLoading(false);

        // If speaking, play intro audio
        if (module === 'speaking') {
            let intro = "Welcome to the Mock Test. Please read the topic below. When ready, click record.";
            
            if (activeContext === 'FSP') {
                intro = "Willkommen zur Fachsprachenprüfung Simulation. Bitte lesen Sie den Fall. Klicken Sie auf Aufnahme, um zu beginnen.";
            } else if (activeContext === 'USMLE') {
                intro = "Welcome to the Standardized Patient Encounter. Please read the patient doorway information. Record your History Taking session.";
            } else if (activeContext === 'MBA') {
                intro = "Welcome to the Interview Phase. Please prepare your answer to the following behavioral question.";
            }

            playAudio(intro);
        }
    };

    const playAudio = async (text: string) => {
        const tts = await generateSpeech(text);
        if (tts?.audioData) {
            const audio = new Audio(`data:audio/mp3;base64,${tts.audioData}`);
            audio.play();
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = async () => {
                    const base64String = (reader.result as string).split(',')[1];
                    setLoading(true);
                    const transcript = await transcribeAudioFile(base64String, 'audio/mp3');
                    setSubmission(prev => prev ? prev + "\n" + transcript : transcript);
                    setLoading(false);
                };
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Microphone access denied.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleSubmit = async () => {
        if (!submission.trim()) return;
        setLoading(true);
        // Pass actual context for correct rubric application
        const result = await gradeMockSubmission(activeModule as 'writing' | 'speaking', activeContext, prompt || '', submission);
        setFeedback(result);
        setLoading(false);
    };

    return (
        <div className={`h-full flex flex-col ${className}`}>
            {/* Header */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span className="bg-indigo-600 text-white text-sm px-2 py-1 rounded uppercase tracking-wider">{activeContext}</span>
                    Mock Exam Suite
                </h2>
                <p className="text-slate-400 text-sm mt-2">
                    Select a module to begin a strict, AI-graded simulation.
                </p>
            </div>

            {/* MODULE SELECTION GRID */}
            {!activeModule && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
                    {/* Writing Module */}
                    <div onClick={() => startTest('writing')} onKeyDown={(e) => e.key === 'Enter' && startTest('writing')} role="button" tabIndex={0} className="cursor-pointer group p-6 bg-slate-800/50 border border-slate-700 rounded-2xl hover:border-indigo-500 hover:bg-slate-800 transition-all focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                        <div className="w-12 h-12 bg-indigo-900/50 rounded-xl flex items-center justify-center text-2xl mb-4 text-indigo-400 border border-indigo-500/30" aria-hidden="true">✍️</div>
                        <h3 className="font-bold text-slate-200 text-lg">Writing Task</h3>
                        <p className="text-xs text-slate-500 mt-2">Essay, Patient Note, or Case Analysis.</p>
                    </div>

                    {/* Speaking Module */}
                    <div onClick={() => startTest('speaking')} onKeyDown={(e) => e.key === 'Enter' && startTest('speaking')} role="button" tabIndex={0} className="cursor-pointer group p-6 bg-slate-800/50 border border-slate-700 rounded-2xl hover:border-teal-500 hover:bg-slate-800 transition-all focus:ring-2 focus:ring-teal-500 focus:outline-none">
                        <div className="w-12 h-12 bg-teal-900/50 rounded-xl flex items-center justify-center text-2xl mb-4 text-teal-400 border border-teal-500/30" aria-hidden="true">🎙️</div>
                        <h3 className="font-bold text-slate-200 text-lg">Speaking Test</h3>
                        <p className="text-xs text-slate-500 mt-2">Interview, Anamnese, or Patient Encounter.</p>
                    </div>

                    {/* Reading Module */}
                    <div onClick={() => startTest('reading')} onKeyDown={(e) => e.key === 'Enter' && startTest('reading')} role="button" tabIndex={0} className="cursor-pointer group p-6 bg-slate-800/50 border border-slate-700 rounded-2xl hover:border-amber-500 hover:bg-slate-800 transition-all focus:ring-2 focus:ring-amber-500 focus:outline-none">
                        <div className="w-12 h-12 bg-amber-900/50 rounded-xl flex items-center justify-center text-2xl mb-4 text-amber-400 border border-amber-500/30" aria-hidden="true">📖</div>
                        <h3 className="font-bold text-slate-200 text-lg">Reading Comp.</h3>
                        <p className="text-xs text-slate-500 mt-2">Adaptive passages, Vignettes, or Data Interpretation.</p>
                    </div>
                </div>
            )}

            {/* TEST INTERFACE */}
            {activeModule && (
                <div className="bg-slate-800 border border-slate-700 rounded-2xl flex flex-col flex-1 overflow-hidden shadow-2xl animate-fade-in-up">
                    {/* Toolbar */}
                    <div className="flex justify-between items-center p-4 border-b border-slate-700 bg-slate-900/50">
                        <span className="text-xs font-bold uppercase px-3 py-1 bg-slate-700 text-slate-300 rounded border border-slate-600">
                            {activeModule}
                        </span>
                        <button onClick={resetTest} className="text-slate-400 hover:text-white text-xs font-bold uppercase tracking-wide transition-colors">
                            ✕ Exit Exam
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 custom-scroll">
                        {loading && !prompt && !submission ? (
                            <div className="h-full flex flex-col items-center justify-center">
                                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                <div className="text-indigo-400 text-sm animate-pulse">Examiner is preparing materials...</div>
                            </div>
                        ) : (
                            <div className="flex flex-col lg:flex-row gap-8 h-full">
                                {/* Prompt & Input Area */}
                                <div className="flex-1 flex flex-col min-h-0">
                                    <div className="bg-slate-100 p-6 rounded-xl border border-slate-300 shadow-inner mb-6 text-slate-900 overflow-y-auto max-h-[300px]">
                                        <h4 className="text-xs font-bold text-slate-500 uppercase mb-3 border-b border-slate-200 pb-2">Exam Prompt</h4>
                                        <div className="prose prose-sm prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: safeMarkdown(prompt || '') }}></div>
                                    </div>
                                    
                                    {activeModule !== 'reading' && (
                                        <div className="flex-1 flex flex-col">
                                            {/* RECORDING CONTROLS */}
                                            {activeModule === 'speaking' && (
                                                <div className="mb-4 p-4 bg-slate-700/30 rounded-xl border border-slate-600 flex items-center justify-between">
                                                    <div>
                                                        <h5 className="font-bold text-slate-300 text-sm">Audio Response</h5>
                                                        <p className="text-[10px] text-slate-500">Record your answer. AI will transcribe & grade it.</p>
                                                    </div>
                                                    <button 
                                                        onClick={isRecording ? stopRecording : startRecording}
                                                        className={`px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-slate-200 text-slate-900 hover:bg-white'}`}
                                                    >
                                                        {isRecording ? '⏹ Stop' : '🎙 Record Answer'}
                                                    </button>
                                                </div>
                                            )}

                                            <textarea 
                                                value={submission}
                                                onChange={(e) => setSubmission(e.target.value)}
                                                className="w-full flex-1 p-4 rounded-xl border border-slate-600 bg-slate-900/50 text-slate-300 focus:border-indigo-500 outline-none resize-none font-mono text-sm mb-4"
                                                placeholder={activeModule === 'speaking' ? "Transcript will appear here..." : "Type your essay here..."}
                                            />
                                            <div className="flex justify-end">
                                                <button 
                                                    onClick={handleSubmit} 
                                                    disabled={loading || isRecording}
                                                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
                                                >
                                                    {loading ? 'Grading...' : '📝 Submit for Grading'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Results Area */}
                                {feedback && (
                                    <div className="w-full lg:w-1/3 bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-2xl overflow-y-auto max-h-[600px] animate-slide-in-right">
                                        <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-200 pb-3">
                                            <span>🏆</span> Official Score Report
                                        </h4>
                                        <div className="prose prose-sm prose-slate" dangerouslySetInnerHTML={{ __html: safeMarkdown(feedback) }}></div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MockSuite;
