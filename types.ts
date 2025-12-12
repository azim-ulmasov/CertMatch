
export type CertType = 'language' | 'medical' | 'uni';

export interface Cert {
  id: number;
  name: string;
  type: CertType;
  desc: string;
  details: string; // New field for hover info
}

export interface Message {
  id: string;
  sender: 'user' | 'ai' | 'guest' | 'system';
  text: string;
  type?: 'text' | 'image' | 'audio' | 'video_analysis';
  imageUrl?: string; // For generated images
  audioData?: string; // Base64 audio for TTS
  isStreaming?: boolean; // For live transcription updates
}

export type ExamContext = 'IELTS' | 'FSP' | 'KP' | 'USMLE' | 'MBA' | 'LSAT';
export type SessionMode = 'pilot' | 'partner' | 'audit_demo';

export interface AuditResult {
  score: string;
  feedback: string;
}

export interface LiveSessionStatus {
  isConnected: boolean;
  isSpeaking: boolean;
  error?: string;
}

export interface StudySource {
    id: string;
    title: string;
    type: 'pdf' | 'text' | 'url' | 'youtube';
    content: string; // For URLs, this is the Link; for files, it's the text content
    isSelected: boolean;
}

export interface TechSpec {
    feature: string;
    model: string;
    description: string;
    category: 'Audio' | 'Video' | 'Text' | 'Multimodal';
}

export interface VocabCard {
    id: string;
    term: string;
    definition: string;
    timestamp: number;
}
