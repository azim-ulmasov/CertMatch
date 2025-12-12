import React from 'react';
import { Message } from '../types';
import { marked } from 'marked';

interface ChatBubbleProps {
  msg: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ msg }) => {
  const isUser = msg.sender === 'user';
  const isSystem = msg.sender === 'system';
  const isGuest = msg.sender === 'guest';
  
  // Safe HTML rendering for markdown
  const createMarkup = (text: string) => {
    return { __html: marked.parse(text) };
  };

  if (isSystem) {
      return (
          <div className="flex justify-center my-4 animate-fade-in">
              <span className="bg-slate-800/50 text-slate-400 text-xs px-3 py-1 rounded-full border border-slate-700">
                  {msg.text}
              </span>
          </div>
      );
  }

  return (
    <div className={`msg-anim flex flex-col ${isUser ? 'items-end ml-auto' : 'items-start'} max-w-[85%] mb-4`}>
      <div className={`text-[10px] font-bold mb-1 ml-1 flex items-center gap-2 
        ${isUser ? 'text-slate-400' : isGuest ? 'text-emerald-400' : 'text-indigo-400'}`}>
        {isUser ? 'You' : isGuest ? 'Sarah (Peer)' : 'AI Co-Pilot'}
        {msg.isStreaming && <span className="ml-2 animate-pulse text-xs">●</span>}
      </div>
      
      <div className={`px-4 py-3 rounded-2xl shadow-md text-sm leading-relaxed overflow-hidden 
        ${isUser 
            ? 'bg-indigo-600 text-white rounded-tr-none' 
            : isGuest
                ? 'bg-emerald-900/40 text-emerald-100 border border-emerald-800 rounded-tl-none'
                : 'bg-slate-700 text-slate-200 border border-slate-600 rounded-tl-none'}`}>
            
        {/* Text Content */}
        {msg.text && (
            <div dangerouslySetInnerHTML={createMarkup(msg.text)} />
        )}

        {/* Image Content (Scenario Generation) */}
        {msg.type === 'image' && msg.imageUrl && (
            <img src={msg.imageUrl} alt="Generated Scenario" className="mt-2 rounded-lg w-full max-w-sm border border-white/10" />
        )}

        {/* Audio Content (TTS) */}
        {msg.audioData && (
             <div className="mt-2 flex items-center gap-2">
                 <button 
                    onClick={() => {
                        const snd = new Audio(`data:audio/mp3;base64,${msg.audioData}`);
                        snd.play();
                    }}
                    className="text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded flex items-center gap-1 transition-colors">
                    🔊 Play Audio
                 </button>
             </div>
        )}
      </div>
    </div>
  );
};

export default ChatBubble;