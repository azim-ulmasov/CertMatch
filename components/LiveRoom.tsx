import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ExamContext, Message, StudySource, SessionMode, VocabCard } from '../types';
import { SAMPLE_SOURCES } from '../constants';
import ChatBubble from './ChatBubble';
import AuditModal from './AuditModal';
import TechSpecs from './TechSpecs';
import MockSuite from './MockSuite'; 
import FlashcardDeck from './FlashcardDeck';
import AudioOverviewPlayer from './AudioOverviewPlayer'; // NEW
import { 
  generateChatMessage, 
  generateCheatSheet, 
  generateScenarioImage, 
  searchFact, 
  generateSpeech,
  generateAudit,
  connectLiveSession,
  generateAudioOverview,
  transcribeAudioFile,
  generateVocabDefinition 
} from '../services/geminiService';

type ViewMode = 'chat' | 'mock';

const LiveRoom: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', sender: 'ai', text: 'Welcome to CertMatch. **No account required.** Select a mode to begin. \n\n**💡 Tip:** Highlight any text in our chat to create a Flashcard!', type: 'text' }
  ]);
  const [input, setInput] = useState('');
  const [context, setContext] = useState<ExamContext>('IELTS');
  const [mode, setMode] = useState<SessionMode>('pilot');
  const [activeView, setActiveView] = useState<ViewMode>('chat'); 
  
  const [isTyping, setIsTyping] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [useCamera, setUseCamera] = useState(false);
  
  const [showAudit, setShowAudit] = useState(false);
  const [showTechSpecs, setShowTechSpecs] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<string | null>(null);
  
  // Flashcards - load from localStorage
  const [vocabDeck, setVocabDeck] = useState<VocabCard[]>(() => {
    try {
      const saved = localStorage.getItem('certmatch-vocab-deck');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [showFlashcards, setShowFlashcards] = useState(false);

  // Audio Overview (NotebookLM)
  const [showAudioOverview, setShowAudioOverview] = useState(false);
  const [showAudioConfig, setShowAudioConfig] = useState(false);
  const [audioOverviewLoading, setAudioOverviewLoading] = useState(false);
  const [audioOverviewData, setAudioOverviewData] = useState<string | null>(null);
  const [audioOverviewScript, setAudioOverviewScript] = useState<string>("");
  const [audioFocus, setAudioFocus] = useState("");
  const [audioSourceType, setAudioSourceType] = useState<'source' | 'chat'>('source');

  // Sources & Modals
  const [sources, setSources] = useState<StudySource[]>(SAMPLE_SOURCES['IELTS']);
  const [activeSourceId, setActiveSourceId] = useState<string>(SAMPLE_SOURCES['IELTS'][0].id);
  const [showSourceMenu, setShowSourceMenu] = useState(false);
  const [showUrlModal, setShowUrlModal] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  
  // Custom Topic
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [customTopicTitle, setCustomTopicTitle] = useState('');
  const [customTopicContent, setCustomTopicContent] = useState('');

  // Selection / Vocab State
  const [selection, setSelection] = useState<{ x: number, y: number, text: string } | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const liveSessionRef = useRef<any>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeView]);

  useEffect(() => {
      const newSources = SAMPLE_SOURCES[context] || [];
      setSources(newSources);
      if (newSources.length > 0) setActiveSourceId(newSources[0].id);
  }, [context]);

  // Persist vocab deck to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('certmatch-vocab-deck', JSON.stringify(vocabDeck));
    } catch { /* quota exceeded - ignore */ }
  }, [vocabDeck]);

  const addMessage = useCallback((msg: Message) => {
    setMessages(prev => [...prev, msg]);
  }, []);

  const getActiveSourceText = () => {
      const source = sources.find(s => s.id === activeSourceId);
      return source ? source.content : undefined;
  };

  const getActiveSourceTitle = () => {
    const source = sources.find(s => s.id === activeSourceId);
    return source ? source.title : "Unknown Source";
  };

  const handleMouseUp = () => {
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) {
          const range = sel.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          setSelection({
              x: rect.left + (rect.width / 2),
              y: rect.top - 40,
              text: sel.toString().trim()
          });
      } else {
          setSelection(null);
      }
  };

  const handleCreateVocabCard = async () => {
      if (!selection) return;
      const textToDefine = selection.text;
      setSelection(null); 
      window.getSelection()?.removeAllRanges();

      setIsTyping(true);
      // Generate definition
      const definition = await generateVocabDefinition(textToDefine, context);
      
      // Save to Deck
      const newCard: VocabCard = {
          id: Date.now().toString(),
          term: textToDefine,
          definition: definition,
          timestamp: Date.now()
      };
      setVocabDeck(prev => [...prev, newCard]);

      // Confirm to user
      addMessage({ 
          id: Date.now().toString(), 
          sender: 'system', 
          text: `✨ **Added to Deck:** "${textToDefine}" saved! You now have ${vocabDeck.length + 1} cards.`, 
          type: 'text' 
      });
      setIsTyping(false);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text: input, type: 'text' };
    addMessage(userMsg);
    setInput('');
    setIsTyping(true);

    const responseText = await generateChatMessage(input, context, mode, getActiveSourceText());
    
    let audioData;
    if (responseText.length < 200 && mode !== 'audit_demo') {
        const tts = await generateSpeech(responseText);
        if (tts) audioData = tts.audioData;
    }

    const aiMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        sender: 'ai', 
        text: responseText, 
        type: audioData ? 'audio' : 'text',
        audioData
    };
    
    setIsTyping(false);
    addMessage(aiMsg);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsTyping(true);
      addMessage({ id: Date.now().toString(), sender: 'user', text: `📁 Uploaded: ${file.name}`, type: 'text' });

      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64String = (reader.result as string).split(',')[1];
          const transcription = await transcribeAudioFile(base64String, file.type);
          
          addMessage({ 
              id: Date.now().toString(), 
              sender: 'ai', 
              text: `**📝 Audio Transcription:**\n\n${transcription}`, 
              type: 'text' 
          });
          setIsTyping(false);
      };
      reader.readAsDataURL(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowSourceMenu(false);
  };

  const handleUrlSubmit = () => {
      if (!urlInput.trim()) return;
      
      const isYoutube = urlInput.includes('youtube.com') || urlInput.includes('youtu.be');
      const newSource: StudySource = {
          id: Date.now().toString(),
          title: isYoutube ? 'YouTube Source' : 'Web Source',
          type: isYoutube ? 'youtube' : 'url',
          content: urlInput,
          isSelected: true
      };
      
      setSources(prev => [newSource, ...prev]);
      setActiveSourceId(newSource.id);
      
      addMessage({ 
          id: Date.now().toString(), 
          sender: 'system', 
          text: `🌐 **Source Added:** Linked to ${urlInput}. I can now discuss this content or generate an audio overview for it.`, 
          type: 'text' 
      });

      setShowUrlModal(false);
      setUrlInput('');
      setShowSourceMenu(false);
  };

  const handleTopicSubmit = () => {
      if (!customTopicTitle.trim()) return;

      const newSource: StudySource = {
          id: Date.now().toString(),
          title: customTopicTitle,
          type: 'text',
          content: customTopicContent.trim() || customTopicTitle, // Use title as content if desc is empty
          isSelected: true
      };

      setSources(prev => [newSource, ...prev]);
      setActiveSourceId(newSource.id);

      addMessage({ 
          id: Date.now().toString(), 
          sender: 'system', 
          text: `📝 **Topic Set:** "${customTopicTitle}". I'll use this as context for our chat and audio deep dives.`, 
          type: 'text' 
      });

      setShowTopicModal(false);
      setCustomTopicTitle('');
      setCustomTopicContent('');
      setShowSourceMenu(false);
  };

  const generateAudioOverviewHandler = async () => {
      setShowAudioConfig(false); // Close config modal if open
      
      let sourceToUse: StudySource | undefined;
      
      if (audioSourceType === 'chat') {
          // Create temporary source from chat history
          const chatTranscript = messages.map(m => `${m.sender.toUpperCase()}: ${m.text}`).join('\n');
          sourceToUse = {
              id: 'chat-history',
              title: 'Current Chat Session Review',
              type: 'text',
              content: chatTranscript,
              isSelected: true
          };
      } else {
          sourceToUse = sources.find(s => s.id === activeSourceId);
      }

      if (!sourceToUse) return;

      setShowAudioOverview(true);
      setAudioOverviewLoading(true);
      setAudioOverviewData(null);
      setAudioOverviewData(null);
      setAudioOverviewScript("");

      const result = await generateAudioOverview(sourceToUse, audioFocus);
      if (result && result.audioData) {
          setAudioOverviewData(result.audioData);
          setAudioOverviewScript(result.script);
      } else {
          alert("Failed to generate audio overview.");
          setShowAudioOverview(false);
      }
      setAudioOverviewLoading(false);
      setAudioFocus(""); // Reset focus after generation
  };

  const handleToolCheatSheet = async () => {
    setIsTyping(true);
    const text = await generateCheatSheet(context);
    addMessage({ id: Date.now().toString(), sender: 'ai', text, type: 'text' });
    setIsTyping(false);
  };

  const handleToolScenario = async () => {
    setIsTyping(true);
    const { text, imageUrl } = await generateScenarioImage(context);
    addMessage({ 
        id: Date.now().toString(), 
        sender: 'ai', 
        text: `**Scenario:** ${text}`, 
        type: 'image',
        imageUrl 
    });
    setIsTyping(false);
  };

  const handleChallenge = async () => {
     setIsTyping(true);
     const fact = await searchFact(`Hardest recent exam question for ${context}`);
     const challengeMsg = `**Examiner Challenge:** Based on recent trends: \n\n ${fact} \n\n How would you answer?`;
     addMessage({ id: Date.now().toString(), sender: 'ai', text: challengeMsg, type: 'text' });
     setIsTyping(false);
  };

  const handleInviteFriend = () => {
      // Use the actual current URL for sharing
      const link = window.location.href;
      
      if (navigator.share) {
          navigator.share({
              title: 'Join me on CertMatch',
              text: 'Practice high-stakes exams with AI.',
              url: link
          }).then(() => {
              addMessage({ id: Date.now().toString(), sender: 'system', text: `🔗 **Shared Successfully!**`, type: 'text' });
          }).catch(console.error);
      } else {
          navigator.clipboard.writeText(link);
          addMessage({ id: Date.now().toString(), sender: 'system', text: `🔗 **Link Copied:** ${link}`, type: 'text' });
      }
  };

  const handleTranscription = (text: string, sender: 'user' | 'ai', isFinal: boolean) => {
    setMessages(prev => {
      const lastMsg = prev[prev.length - 1];
      const isSameSender = lastMsg && lastMsg.sender === sender;
      const isStreaming = lastMsg && lastMsg.isStreaming;

      if (isSameSender && isStreaming) {
        const newMsgs = [...prev];
        newMsgs[newMsgs.length - 1] = { ...lastMsg, text: text, isStreaming: !isFinal };
        return newMsgs;
      } else {
        if (!text) return prev;
        return [...prev, { id: Date.now().toString(), sender, text, type: 'text' as const, isStreaming: !isFinal }];
      }
    });
  };

  const handleCameraToggle = async () => {
      if (useCamera) {
          setUseCamera(false);
      } else {
          try {
              // Explicitly request both permissions now to prevent sequential prompts
              const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
              // Permission granted. Stop streams immediately.
              stream.getTracks().forEach(t => t.stop());
              setUseCamera(true);
          } catch (e) {
              console.error("Camera/Audio permission denied", e);
              // Check if it's specifically a NotAllowedError
              if (e instanceof DOMException && e.name === "NotAllowedError") {
                  alert("Permission denied. Please allow camera/microphone access in your browser address bar.");
              } else {
                  alert("Unable to access camera. Please check your system settings.");
              }
              setUseCamera(false);
          }
      }
  };

  const toggleLiveSession = async () => {
    if (isLiveConnected) {
        liveSessionRef.current?.close();
        setIsLiveConnected(false);
        liveSessionRef.current = null;
        if (videoPreviewRef.current) videoPreviewRef.current.srcObject = null;
    } else {
        try {
            const sessionPromise = await connectLiveSession(
                context, 
                mode,
                (buffer) => {}, 
                () => setIsLiveConnected(false),
                (text, sender, isFinal) => handleTranscription(text, sender, isFinal),
                useCamera ? videoPreviewRef.current! : undefined,
                getActiveSourceText()
            );
            liveSessionRef.current = await sessionPromise;
            setIsLiveConnected(true);
        } catch (e: any) {
            console.error(e);
            let msg = "Could not connect to session.";
            if (e.name === "NotAllowedError" || e.message?.includes("permission")) {
                msg = "Permission denied. Please allow microphone access to start the session.";
            }
            alert(msg);
            setIsLiveConnected(false);
        }
    }
  };

  const runAudit = async () => {
    setShowAudit(true);
    setAuditLoading(true);
    const transcript = messages.map(m => `${m.sender.toUpperCase()}: ${m.text}`).join('\n');
    const result = await generateAudit(transcript, context, getActiveSourceText());
    setAuditResult(result);
    setAuditLoading(false);
  };

  return (
    <section id="demo" className="py-20 bg-slate-900 relative min-h-screen flex items-center" aria-label="AI Live Room">
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-900 rounded-full mix-blend-screen filter blur-[100px] opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-900 rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 w-full relative z-10">
        <div className="flex justify-between items-end mb-6 text-white">
            <div>
                <span className="text-indigo-400 font-bold tracking-widest text-xs uppercase mb-2 block">Powered by Gemini 3 Pro & Live API</span>
                <h2 className="text-3xl md:text-4xl font-bold">The AI Live Room</h2>
            </div>
            <button 
                onClick={() => setShowTechSpecs(true)}
                className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-full border border-slate-600 text-slate-300 flex items-center gap-2 transition-colors"
            >
                <span>🛠️</span> Under the Hood
            </button>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-auto md:h-[850px] min-h-[80vh]">
          
          {/* SIDEBAR */}
          <div className="w-full md:w-80 bg-slate-900/50 border-r border-slate-700 p-6 flex flex-col gap-6 overflow-y-auto h-auto md:h-full max-h-[300px] md:max-h-full">
            
            {/* 1. Context */}
            <div>
              <label className="text-xs text-slate-500 uppercase font-bold mb-2 block">1. Exam Context</label>
              <select 
                value={context}
                onChange={(e) => setContext(e.target.value as ExamContext)}
                className="w-full bg-slate-800 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="IELTS">🇬🇧 IELTS Academic</option>
                <option value="FSP">🇩🇪 Fachsprachenprüfung (FSP)</option>
                <option value="USMLE">🇺🇸 USMLE</option>
                <option value="MBA">🎓 MBA Admissions</option>
              </select>
            </div>

            {/* 2. ACTIVITY SELECTOR (Chat vs Mock) */}
            <div>
                 <label className="text-xs text-slate-500 uppercase font-bold mb-2 block">2. Activity</label>
                 <div className="grid grid-cols-2 gap-2 bg-slate-800 p-1 rounded-lg border border-slate-700">
                     <button 
                        onClick={() => setActiveView('chat')}
                        className={`text-xs font-bold py-2 rounded-md transition-all ${activeView === 'chat' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                     >
                         💬 Live Chat
                     </button>
                     <button 
                        onClick={() => setActiveView('mock')}
                        className={`text-xs font-bold py-2 rounded-md transition-all ${activeView === 'mock' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                     >
                         📝 Mock Exam
                     </button>
                 </div>
            </div>

            {/* 3. Mode (Only relevant for Chat) */}
            {activeView === 'chat' && (
                <div className="animate-fade-in hidden md:block">
                    <label className="text-xs text-slate-500 uppercase font-bold mb-2 block">3. Chat Mode</label>
                    <div className="flex flex-col gap-2">
                        <button onClick={() => setMode('pilot')} className={`text-left p-3 rounded-lg border transition-all ${mode === 'pilot' ? 'bg-indigo-600/20 border-indigo-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400'}`}>
                            <div className="font-bold text-xs flex items-center gap-2"><span>✈️</span> Cert-Pilot</div>
                        </button>
                        <button onClick={() => setMode('partner')} className={`text-left p-3 rounded-lg border transition-all ${mode === 'partner' ? 'bg-teal-600/20 border-teal-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400'}`}>
                            <div className="font-bold text-xs flex items-center gap-2"><span>🤝</span> LearnPartner</div>
                        </button>
                        <button onClick={() => setMode('audit_demo')} className={`text-left p-3 rounded-lg border transition-all ${mode === 'audit_demo' ? 'bg-amber-600/20 border-amber-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400'}`}>
                            <div className="font-bold text-xs flex items-center gap-2"><span>📈</span> AI Support</div>
                        </button>
                    </div>
                </div>
            )}

            {/* Mobile Mode Selector */}
            {activeView === 'chat' && (
                <div className="md:hidden block">
                    <label className="text-xs text-slate-500 uppercase font-bold mb-2 block">3. Chat Mode</label>
                    <select 
                        value={mode} 
                        onChange={(e) => setMode(e.target.value as SessionMode)}
                        className="w-full bg-slate-800 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 outline-none focus:border-indigo-500 transition-colors"
                    >
                        <option value="pilot">✈️ Cert-Pilot (Strict)</option>
                        <option value="partner">🤝 LearnPartner (Friendly)</option>
                        <option value="audit_demo">📈 AI Support (Analytical)</option>
                    </select>
                </div>
            )}

            {/* Tools (Only for Chat) */}
            {activeView === 'chat' && (
                <div className="space-y-3 animate-fade-in hidden md:block">
                <label className="text-xs text-indigo-400 uppercase font-bold block">4. Tools</label>
                
                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg border border-slate-700">
                        <span className="text-xs font-bold text-slate-300">📹 Enable Camera</span>
                        <button 
                            onClick={handleCameraToggle} 
                            className={`w-10 h-5 rounded-full relative transition-colors ${useCamera ? 'bg-green-500' : 'bg-slate-600'}`}
                        >
                            <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${useCamera ? 'left-5.5' : 'left-0.5'}`}></span>
                        </button>
                </div>

                {/* NEW AUDIO OVERVIEW BUTTON */}
                <button 
                    onClick={() => setShowAudioConfig(true)}
                    className="w-full text-left px-4 py-3 bg-gradient-to-r from-indigo-900/50 to-purple-900/50 hover:from-indigo-800 hover:to-purple-800 border border-indigo-500/30 rounded-lg text-xs text-white font-bold transition-all flex items-center gap-3 animate-fade-in-up"
                >
                    <span className="bg-white text-indigo-900 rounded-full w-5 h-5 flex items-center justify-center text-[10px]">🎧</span> 
                    Generate Audio Deep Dive
                </button>

                {/* VOCAB BUTTON */}
                {vocabDeck.length > 0 && (
                    <button 
                        onClick={() => setShowFlashcards(true)}
                        className="w-full text-left px-4 py-3 bg-indigo-900/20 hover:bg-indigo-900/30 border border-indigo-700/50 rounded-lg text-xs text-indigo-300 font-bold transition-all flex items-center gap-3 animate-fade-in-up"
                    >
                        <span>🗂</span> Study Flashcards ({vocabDeck.length})
                    </button>
                )}

                {/* SOURCE MANAGEMENT */}
                <div className="relative">
                    <button onClick={() => setShowSourceMenu(!showSourceMenu)} disabled={isTyping} className="w-full text-left px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-300 font-semibold transition-all flex items-center gap-3">
                        <span>➕</span> Add Source (File/Link)
                    </button>
                    {showSourceMenu && (
                        <div className="absolute top-full left-0 w-full bg-slate-800 border border-slate-600 rounded-lg mt-1 z-50 shadow-xl overflow-hidden">
                            <button onClick={() => fileInputRef.current?.click()} className="w-full text-left px-4 py-2 hover:bg-slate-700 text-xs text-white border-b border-slate-700">
                                📁 Upload Audio File
                            </button>
                            <button onClick={() => { setShowUrlModal(true); setShowSourceMenu(false); }} className="w-full text-left px-4 py-2 hover:bg-slate-700 text-xs text-white flex items-center gap-2 border-b border-slate-700">
                                🔗 Add URL / YouTube
                            </button>
                            <button onClick={() => { setShowTopicModal(true); setShowSourceMenu(false); }} className="w-full text-left px-4 py-2 hover:bg-slate-700 text-xs text-white flex items-center gap-2">
                                📝 Enter Topic / Text
                            </button>
                        </div>
                    )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="audio/*" className="hidden" />

                {/* INVITE FRIEND - Updated with Share API logic in handler */}
                <button onClick={handleInviteFriend} className="w-full text-left px-4 py-3 bg-teal-900/20 hover:bg-teal-900/30 border border-teal-700/50 rounded-lg text-xs text-teal-300 font-semibold transition-all flex items-center gap-3 animate-fade-in-up">
                    <span>🔗</span> Invite Friend / Share App
                </button>

                <button onClick={handleToolCheatSheet} disabled={isTyping} className="w-full text-left px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-300 font-semibold transition-all flex items-center gap-3">
                    <span>📝</span> Vocab Cheat Sheet
                </button>
                </div>
            )}

            {activeView === 'chat' && (
                <div className="mt-auto animate-fade-in hidden md:block">
                    <button 
                        onClick={toggleLiveSession}
                        className={`w-full py-4 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all ${isLiveConnected ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}
                    >
                        {isLiveConnected ? (
                            <><span>⏹</span> Stop Live Session</>
                        ) : (
                            <><span>🎙️</span> Start Live Session</>
                        )}
                    </button>
                    <button onClick={runAudit} className="w-full mt-3 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold py-3 rounded-xl text-sm transition-all border border-slate-600">
                        End & Audit Session
                    </button>
                </div>
            )}
          </div>

          {/* MAIN CONTENT AREA */}
          <div className="flex-1 flex flex-col bg-slate-800 relative overflow-hidden h-full">
            
            {activeView === 'mock' ? (
                // MOCK EXAM VIEW
                <div className="flex-1 p-6 h-full overflow-hidden">
                    <MockSuite activeContext={context} className="animate-fade-in" />
                </div>
            ) : (
                // CHAT VIEW
                <>
                    {/* VIDEO PREVIEW */}
                    <div className={`absolute top-6 right-6 z-20 w-32 md:w-48 rounded-xl overflow-hidden shadow-2xl border-2 border-slate-500 bg-black transition-all duration-500 ${isLiveConnected && useCamera ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 -translate-y-4 pointer-events-none'}`}>
                        <div className="relative pt-[75%]">
                            <video ref={videoPreviewRef} muted playsInline className="absolute top-0 left-0 w-full h-full object-cover transform scale-x-[-1]" />
                        </div>
                        <div className="absolute bottom-2 left-2 bg-red-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded animate-pulse shadow-md">● LIVE</div>
                    </div>

                    {/* SELECTION POPUP */}
                    {selection && (
                        <div 
                            style={{ position: 'fixed', left: selection.x, top: selection.y, transform: 'translateX(-50%)', zIndex: 100 }}
                            className="flex flex-col items-center animate-fade-in-up"
                        >
                            <button 
                                onClick={handleCreateVocabCard}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-2 transition-transform hover:scale-105 active:scale-95"
                            >
                                <span>✨</span> Create Vocab Card
                            </button>
                            <div className="w-2 h-2 bg-indigo-600 rotate-45 -mt-1"></div>
                        </div>
                    )}

                    <div
                        className="flex-1 p-4 md:p-6 overflow-y-auto chat-scroll bg-slate-800/50 relative z-10"
                        onMouseUp={handleMouseUp}
                        role="log"
                        aria-label="Chat messages"
                        aria-live="polite"
                    >
                        {messages.map((msg, idx) => (
                            <ChatBubble key={msg.id + idx} msg={msg} />
                        ))}
                        {isTyping && !isLiveConnected && (
                            <div className="text-xs text-slate-500 ml-4 animate-pulse">Gemini is writing...</div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <div className="p-4 bg-slate-900 border-t border-slate-700 relative z-10">
                        {/* Mobile Action Bar */}
                        <div className="flex md:hidden gap-2 mb-2">
                            <button onClick={toggleLiveSession} className={`flex-1 py-2 rounded-lg text-xs font-bold text-white transition-colors ${isLiveConnected ? 'bg-red-500' : 'bg-indigo-600'}`}>
                                {isLiveConnected ? 'Stop Live' : '🎙 Start Live'}
                            </button>
                            <button onClick={runAudit} className="flex-1 bg-slate-700 py-2 rounded-lg text-xs font-bold text-slate-300">
                                📊 Audit
                            </button>
                        </div>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder={isLiveConnected ? "Listening..." : "Type response..."}
                                disabled={isLiveConnected} 
                                className="w-full bg-slate-800 border border-slate-600 rounded-full pl-6 pr-14 py-3 md:py-4 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                            <button onClick={handleSend} disabled={isLiveConnected} aria-label="Send message" className="absolute right-2 top-1.5 bottom-1.5 w-8 h-8 md:w-10 md:h-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center transition-colors shadow-lg disabled:bg-slate-700">
                                <span aria-hidden="true">➤</span>
                            </button>
                        </div>
                    </div>
                </>
            )}

            <AuditModal 
                isOpen={showAudit} 
                onClose={() => setShowAudit(false)} 
                isLoading={auditLoading} 
                result={auditResult} 
            />
            
            <TechSpecs 
                isOpen={showTechSpecs}
                onClose={() => setShowTechSpecs(false)}
            />

            {/* FLASHCARD MODAL */}
            {showFlashcards && (
                <FlashcardDeck 
                    cards={vocabDeck} 
                    onClose={() => setShowFlashcards(false)} 
                />
            )}

            {/* URL INPUT MODAL */}
            {showUrlModal && (
                <div className="absolute inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
                    <div className="bg-slate-800 border border-slate-600 p-6 rounded-2xl w-full max-w-md shadow-2xl">
                        <h3 className="text-white font-bold text-lg mb-4">Add Web or YouTube Source</h3>
                        <p className="text-slate-400 text-sm mb-4">Paste a link below. Gemini will analyze the content to improve your study session.</p>
                        <input 
                            type="text" 
                            placeholder="https://youtube.com/... or https://wikipedia.org/..."
                            value={urlInput}
                            onChange={(e) => setUrlInput(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white mb-4 focus:border-indigo-500 outline-none"
                        />
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowUrlModal(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
                            <button onClick={handleUrlSubmit} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-sm">Add Source</button>
                        </div>
                    </div>
                </div>
            )}

            {/* TOPIC INPUT MODAL */}
            {showTopicModal && (
                <div className="absolute inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
                    <div className="bg-slate-800 border border-slate-600 p-6 rounded-2xl w-full max-w-md shadow-2xl">
                        <h3 className="text-white font-bold text-lg mb-4">Set Discussion Topic</h3>
                        <p className="text-slate-400 text-sm mb-4">Enter a topic or paste study notes. The AI hosts will discuss this.</p>
                        
                        <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Topic Title</label>
                        <input 
                            type="text" 
                            placeholder="e.g. Photosynthesis"
                            value={customTopicTitle}
                            onChange={(e) => setCustomTopicTitle(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white mb-4 focus:border-indigo-500 outline-none"
                        />

                        <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Context / Details (Optional)</label>
                        <textarea 
                            placeholder="e.g. Focus on the light-dependent reactions..."
                            value={customTopicContent}
                            onChange={(e) => setCustomTopicContent(e.target.value)}
                            className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white mb-4 focus:border-indigo-500 outline-none resize-none"
                        />

                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowTopicModal(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
                            <button onClick={handleTopicSubmit} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-sm">Set Topic</button>
                        </div>
                    </div>
                </div>
            )}

            {/* AUDIO CONFIG MODAL (NEW) */}
            {showAudioConfig && (
                <div className="absolute inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
                    <div className="bg-slate-800 border border-slate-600 p-6 rounded-2xl w-full max-w-md shadow-2xl animate-fade-in-up">
                        <h3 className="text-white font-bold text-lg mb-2">Configure Audio Deep Dive</h3>
                        <p className="text-slate-400 text-sm mb-6">Customize what Alex & Jamie discuss.</p>
                        
                        {/* 1. Source Selection */}
                        <div className="mb-6">
                            <label className="text-xs text-slate-500 uppercase font-bold block mb-2">Discussion Source</label>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setAudioSourceType('source')}
                                    className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${audioSourceType === 'source' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-700 border-slate-600 text-slate-300'}`}
                                >
                                    📄 Active Source
                                </button>
                                <button 
                                    onClick={() => setAudioSourceType('chat')}
                                    className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${audioSourceType === 'chat' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-700 border-slate-600 text-slate-300'}`}
                                >
                                    💬 Chat Session
                                </button>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-2 truncate">
                                {audioSourceType === 'source' ? `Current: ${getActiveSourceTitle()}` : "Discusses your current conversation history."}
                            </p>
                        </div>

                        {/* 2. Focus Topic */}
                        <div className="mb-6">
                            <label className="text-xs text-slate-500 uppercase font-bold block mb-2">Specific Focus (Optional)</label>
                            <textarea 
                                placeholder="e.g. Focus on my grammar mistakes, or Discuss the key arguments..."
                                value={audioFocus}
                                onChange={(e) => setAudioFocus(e.target.value)}
                                className="w-full h-20 bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm focus:border-indigo-500 outline-none resize-none"
                            />
                            <div className="flex gap-2 mt-2 overflow-x-auto pb-1 no-scrollbar">
                                <button onClick={() => setAudioFocus("Identify my weaknesses")} className="whitespace-nowrap px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded-full text-[10px] text-slate-300 border border-slate-600">Identify Weaknesses</button>
                                <button onClick={() => setAudioFocus("Summarize key points")} className="whitespace-nowrap px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded-full text-[10px] text-slate-300 border border-slate-600">Key Points</button>
                                <button onClick={() => setAudioFocus("Exam Strategy Tips")} className="whitespace-nowrap px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded-full text-[10px] text-slate-300 border border-slate-600">Exam Strategy</button>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
                            <button onClick={() => setShowAudioConfig(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
                            <button 
                                onClick={generateAudioOverviewHandler} 
                                className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg font-bold text-sm shadow-lg"
                            >
                                Generate Podcast
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* AUDIO OVERVIEW PLAYER */}
            {showAudioOverview && (
                <AudioOverviewPlayer 
                    audioData={audioOverviewData}
                    topic={audioSourceType === 'source' ? getActiveSourceTitle() : "Session Review"}
                    transcript={audioOverviewScript}
                    onClose={() => setShowAudioOverview(false)}
                    isLoading={audioOverviewLoading}
                />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiveRoom;