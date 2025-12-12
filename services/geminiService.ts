import { GoogleGenAI, Modality, Type, LiveServerMessage } from "@google/genai";
import { SYSTEM_INSTRUCTIONS, MODE_INSTRUCTIONS } from "../constants";
import { ExamContext, SessionMode, StudySource } from "../types";
import { createPcmBlob, base64ToUint8Array, decodeAudioData, arrayBufferToBase64 } from "./audioUtils";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// --- SMART SELECTION: VOCAB CARD ---
export const generateVocabDefinition = async (text: string, context: ExamContext): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `
                The user has highlighted the following text while studying for the ${context} exam: "${text}".
                
                ACTION:
                1. If it is a single word: Create a "Vocabulary Card" with Definition, Part of Speech, C1/C2 Synonyms, and an Example Sentence relevant to ${context}.
                2. If it is a phrase/sentence: Extract the top 3 most difficult/high-value words and create a mini cheat sheet for them.
                
                Format as concise Markdown. Use emoji for visual separation.
            `,
        });
        return response.text || "Could not define term.";
    } catch (error) {
        console.error("Vocab generation error:", error);
        return "Error generating vocabulary card.";
    }
};

// --- MOCK TEST SUITE SERVICES ---

export const generateMockPrompt = async (
    moduleType: 'writing' | 'speaking' | 'reading', 
    examType: ExamContext
): Promise<string> => {
    try {
        let promptText = "";
        
        // --- WRITING MODULES ---
        if (moduleType === 'writing') {
            switch (examType) {
                case 'IELTS':
                    promptText = "Generate a challenging IELTS Writing Task 2 prompt about a modern social issue (e.g., technology, environment). Return ONLY the prompt.";
                    break;
                case 'FSP':
                    promptText = "Generieren Sie ein Fallbeispiel für den schriftlichen Teil der Fachsprachenprüfung (Arztbrief). Geben Sie kurz die Patientendaten (Name, Alter, Symptome) an.";
                    break;
                case 'USMLE':
                    promptText = "Generate a 'Patient Note' scenario for USMLE Step 2 CS. Provide the patient vitals and chief complaint. The student must write the History and Physical.";
                    break;
                case 'MBA':
                    promptText = "Generate a GMAT 'Analysis of an Argument' prompt. Provide a short paragraph arguing a business decision that contains logical flaws.";
                    break;
                default:
                    promptText = `Generate a writing prompt suitable for ${examType}.`;
            }
        } 
        
        // --- SPEAKING MODULES ---
        else if (moduleType === 'speaking') {
            switch (examType) {
                case 'IELTS':
                    promptText = "Generate an IELTS Speaking Part 2 'Cue Card' topic. Include the main topic and 3 bullet points. Return as Markdown.";
                    break;
                case 'FSP':
                    promptText = "Generieren Sie eine kurze Beschreibung eines Patienten für ein FSP Arzt-Patienten-Gespräch Simulation (Anamnese). Nur die Situation.";
                    break;
                case 'USMLE':
                    promptText = "Generate a Clinical Vignette for a Standardized Patient encounter (History Taking). Include Chief Complaint and Opening Statement.";
                    break;
                case 'MBA':
                    promptText = "Generate a difficult MBA Behavioral Interview Question (e.g., about leadership failure or ethical dilemmas).";
                    break;
                default:
                    promptText = `Generate a speaking prompt suitable for ${examType}.`;
            }
        } 
        
        // --- READING MODULES ---
        else if (moduleType === 'reading') {
            switch (examType) {
                case 'IELTS':
                    promptText = "Generate a short academic reading passage (200 words) with 2 multiple choice questions. Topic: Science or History.";
                    break;
                case 'FSP':
                    promptText = "Generieren Sie einen kurzen medizinischen Fachartikel (200 Wörter) mit 2 Verständnisfragen.";
                    break;
                case 'USMLE':
                    promptText = "Generate a USMLE-style Clinical Vignette (150 words) describing a patient case. Follow with a 'What is the most likely diagnosis?' question and 4 options.";
                    break;
                case 'MBA':
                    promptText = "Generate a GMAT Integrated Reasoning-style short business case text (150 words) with 1 data interpretation question.";
                    break;
                default:
                    promptText = `Generate a reading passage suitable for ${examType}.`;
            }
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: promptText,
        });
        return response.text || "Could not generate prompt.";
    } catch (error) {
        console.error("Mock prompt error:", error);
        return "Error generating content. Please try again.";
    }
};

export const gradeMockSubmission = async (
    moduleType: 'writing' | 'speaking',
    examType: ExamContext,
    prompt: string,
    submission: string
): Promise<string> => {
    try {
        let role = 'Examiner';
        let scoringCriteria = '';

        switch (examType) {
            case 'IELTS':
                role = 'Strict IELTS Examiner';
                scoringCriteria = 'Use IELTS Band Descriptors (0-9).';
                break;
            case 'FSP':
                role = 'Strenge FSP Prüfer';
                scoringCriteria = 'Pass/Fail based on medical terminology and grammar.';
                break;
            case 'USMLE':
                role = 'USMLE Step 2 CS Proctor';
                scoringCriteria = 'Focus on Communication & Interpersonal Skills (CIS) and Spoken English Proficiency (SEP).';
                break;
            case 'MBA':
                role = 'Ivy League Admissions Officer';
                scoringCriteria = 'Focus on STAR method, clarity, impact, and authenticity.';
                break;
        }

        const instructions = `
            Act as a ${role}. 
            Task: Grade the following student submission for the ${moduleType} section.
            
            Context/Prompt: ${prompt}
            
            Student Submission: "${submission}"
            
            Criteria: ${scoringCriteria}
            
            Output Requirements:
            1. Provide a Score/Grade.
            2. List 3 strengths.
            3. List 3 critical errors/weaknesses.
            4. Provide a corrected/improved version of a specific part.
            
            Format as Markdown.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: instructions,
        });
        return response.text || "Could not grade submission.";
    } catch (error) {
        return "Error grading submission.";
    }
};

// --- EXISTING SERVICES ---

// --- FAST LOOP (Text Chat) ---
export const generateChatMessage = async (
  message: string,
  context: ExamContext,
  mode: SessionMode,
  sourceContext?: string
): Promise<string> => {
  try {
    let systemInstruction = SYSTEM_INSTRUCTIONS[context] || SYSTEM_INSTRUCTIONS.DEFAULT;
    let modelName = 'gemini-2.5-flash';

    // REQUIREMENT: Chat powered by Gemini 3 Pro
    // We use Pro for the "AI Support" mode which requires deep reasoning.
    if (mode === 'audit_demo') {
        modelName = 'gemini-3-pro-preview';
        systemInstruction += "\n\n[MODE: ANALYTICAL SUPPORT]. Provide deep, reasoned answers. Use complex sentence structures.";
    }

    // Mode Persona Injection
    if (mode === 'partner') {
        systemInstruction = `${MODE_INSTRUCTIONS.PARTNER}\n\nCONTEXT: ${context}\n\n${systemInstruction}`;
    } else if (mode === 'pilot') {
        systemInstruction = `${MODE_INSTRUCTIONS.PILOT}\n\nCONTEXT: ${context}\n\n${systemInstruction}`;
    }
    
    // NotebookLM Feature: Grounding
    if (sourceContext) {
        systemInstruction += `\n\n[CRITICAL NOTEBOOK SOURCE]: The user has provided the following reference material. You MUST prioritize this content over general knowledge:\n${sourceContext}\n\n`;
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: message,
      config: {
        systemInstruction: systemInstruction,
        temperature: mode === 'partner' ? 0.9 : 0.7,
      },
    });

    return response.text || "I'm listening, please continue.";
  } catch (error) {
    console.error("Chat generation failed:", error);
    return "Connection error. Please try again.";
  }
};

// --- REQUIREMENT: TRANSCRIBE AUDIO (Gemini 2.5 Flash) ---
export const transcribeAudioFile = async (base64Audio: string, mimeType: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { inlineData: { mimeType: mimeType, data: base64Audio } },
                    { text: "Please transcribe this audio file verbatim." }
                ]
            }
        });
        return response.text || "Could not transcribe audio.";
    } catch (error) {
        console.error("Transcription error:", error);
        return "Error transcribing file.";
    }
};

// --- REQUIREMENT: VIDEO UNDERSTANDING (Gemini 2.5 Flash / Pro) ---
export const analyzeVideoFrame = async (base64Image: string, prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash', // Flash is great for single frame quick analysis
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
                    { text: prompt }
                ]
            }
        });
        return response.text || "Could not analyze image.";
    } catch (error) {
        console.error("Vision error:", error);
        return "Error analyzing video frame.";
    }
};


// --- AUDIO OVERVIEW (NotebookLM Feature) ---
export const generateAudioOverview = async (source: StudySource, focus?: string): Promise<{ audioData: string, script: string } | null> => {
    try {
        let contentToDiscuss = "";

        if (source.type === 'url' || source.type === 'youtube') {
            // Since we can't scrape client-side, we ask Gemini to browse/ground
            // We pass the URL in the prompt and ask it to use its tools/knowledge
            contentToDiscuss = `The user provided this link: ${source.content}. Use your internal knowledge or grounding capability to discuss the likely content of this page/video.`;
        } else {
            contentToDiscuss = source.content;
        }

        let instruction = "Generate a lively, engaging podcast script (approx 200 words) discussing the following source material.";
        
        if (focus) {
            instruction += `\n\nCRITICAL FOCUS: The user explicitly wants the hosts to discuss: "${focus}". Guide the conversation around this specific topic, weakness, or question.`;
        } else {
            instruction += `\n\nINSTRUCTION: If the content provided above is brief or just a topic name, use your own broad knowledge to discuss the topic in depth. Do not mention that the source is short.`;
        }

        // Step 1: Generate the podcast script
        const scriptResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `${instruction}
            
            Characters:
            - Alex: Energetic host, asks questions, enthusiastic.
            - Jamie: The Expert, calm, deep voice, provides analysis.

            The topic/title is: ${source.title}
            
            The content/context is:
            ${contentToDiscuss.substring(0, 10000)}

            Format the output strictly as:
            Alex: [text]
            Jamie: [text]
            ...
            
            Keep it natural, include fillers like "hmm", "exactly", "wow".`,
            config: {
                tools: (source.type === 'url' || source.type === 'youtube') ? [{ googleSearch: {} }] : undefined
            }
        });
        
        const script = scriptResponse.text;
        if (!script) return null;

        const ttsPrompt = `TTS the following conversation:\n${script}`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: ttsPrompt }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    multiSpeakerVoiceConfig: {
                        speakerVoiceConfigs: [
                            {
                                speaker: 'Alex',
                                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } // Energetic
                            },
                            {
                                speaker: 'Jamie',
                                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } } // Deep/Calm
                            }
                        ]
                    }
                }
            },
        });

        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioData) {
            return { audioData, script };
        }
        return null;

    } catch (error) {
        console.error("Audio Overview error:", error);
        return null;
    }
};

// --- TOOLS: CHEAT SHEET ---
export const generateCheatSheet = async (context: ExamContext): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate a list of 5 high-value vocabulary terms specific to ${context} exams. Return them as a markdown list.`,
        });
        return response.text || "Could not generate cheat sheet.";
    } catch (error) {
        return "Error generating cheat sheet.";
    }
};

// --- TOOLS: GOOGLE SEARCH (Fact Check) ---
export const searchFact = async (query: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: query,
            config: {
                tools: [{ googleSearch: {} }]
            }
        });
        
        // Return text + grounding metadata if useful, but text usually contains the answer
        // Grounding chunks would be in response.candidates[0].groundingMetadata.groundingChunks
        return response.text || "No results found.";
    } catch (error) {
        return "Error performing search.";
    }
};

// --- IMAGE GENERATION (Scenarios) ---
export const generateScenarioImage = async (context: ExamContext): Promise<{ text: string, imageUrl?: string }> => {
    try {
        const textResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Describe a visual scene for a ${context} exam roleplay scenario. Keep it brief.`,
        });
        const sceneDescription = textResponse.text || `A professional setting for ${context}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: sceneDescription }]
            },
            config: {
                imageConfig: {
                    aspectRatio: "16:9"
                    // imageSize not supported on flash-image
                }
            }
        });

        let imageUrl;
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                imageUrl = `data:image/png;base64,${part.inlineData.data}`;
                break;
            }
        }
        
        return { text: sceneDescription, imageUrl };
    } catch (error) {
        console.error("Image gen error:", error);
        return { text: "Could not generate scenario image." };
    }
};

// --- TEXT TO SPEECH ---
export const generateSpeech = async (text: string): Promise<{ audioData: string } | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (audioData) {
        return { audioData };
    }
    return null;
  } catch (error) {
    console.error("TTS error:", error);
    return null;
  }
};

// --- DEEP LOOP (Audit with Thinking) ---
export const generateAudit = async (transcript: string, context: ExamContext, sourceContext?: string): Promise<string> => {
    try {
        let prompt = `Full Session Transcript:\n${transcript}\n\nTask: Perform a deep audit of this student's performance based on ${context} standards. Provide a score and detailed feedback.`;
        if (sourceContext) {
            prompt += `\n\nUse the following REFERENCE MATERIAL for your grading rubric:\n${sourceContext}`;
        }

        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config: {
                thinkingConfig: { thinkingBudget: 32768 }, // Max thinking for deep analysis
            }
        });
        return response.text || "Audit failed to generate.";
    } catch (error) {
        console.error("Audit error:", error);
        return "System error during audit generation.";
    }
};

// --- LIVE API CONNECTION (Audio + Video) ---
export const connectLiveSession = async (
    context: ExamContext,
    mode: SessionMode,
    onAudioData: (buffer: AudioBuffer) => void,
    onClose: () => void,
    onTranscription: (text: string, sender: 'user' | 'ai', isFinal: boolean) => void,
    videoElement?: HTMLVideoElement, // Optional video source for visual understanding
    sourceContext?: string
) => {
    let systemInstruction = SYSTEM_INSTRUCTIONS[context] || SYSTEM_INSTRUCTIONS.DEFAULT;

    if (mode === 'partner') {
        systemInstruction = `${MODE_INSTRUCTIONS.PARTNER}\n\nCONTEXT: ${context}\n\n${systemInstruction}`;
    } else {
        systemInstruction = `${MODE_INSTRUCTIONS.PILOT}\n\nCONTEXT: ${context}\n\n${systemInstruction}`;
    }

    if (sourceContext) {
        systemInstruction += `\n\n[CRITICAL NOTEBOOK SOURCE]: The user has provided the following reference material. You MUST prioritize this content over general knowledge:\n${sourceContext}\n\n`;
    }
    
    // Audio Contexts
    const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    await inputAudioContext.resume();
    await outputAudioContext.resume();
    
    let stream: MediaStream;
    try {
        // Attempt to get user media. If video is requested but fails, we might want to fallback.
        stream = await navigator.mediaDevices.getUserMedia({ 
            audio: true, 
            video: !!videoElement // Only request video if we are using it
        });
    } catch (e) {
        console.error("Microphone/Camera access denied", e);
        // Fallback: If video failed, try audio only
        if (videoElement) {
             console.warn("Retrying with audio only...");
             try {
                stream = await navigator.mediaDevices.getUserMedia({ audio: true });
             } catch (innerErr) {
                console.error("Audio also denied", innerErr);
                throw innerErr; // Re-throw if even audio fails
             }
        } else {
            throw e;
        }
    }

    let nextStartTime = 0;
    let currentInputTranscription = '';
    let currentOutputTranscription = '';
    let videoInterval: number | undefined;

    const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
            onopen: () => {
                console.log("Live Session Connected");
                const source = inputAudioContext.createMediaStreamSource(stream);
                const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                
                scriptProcessor.onaudioprocess = (e) => {
                    const inputData = e.inputBuffer.getChannelData(0);
                    const pcmBlob = createPcmBlob(inputData);
                    sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
                };

                source.connect(scriptProcessor);
                scriptProcessor.connect(inputAudioContext.destination);

                // Video Streaming Logic (Frames)
                // Only start video streaming if we actually got a video track in the stream
                if (videoElement && stream.getVideoTracks().length > 0) {
                    videoElement.srcObject = stream;
                    videoElement.play();
                    
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    // Send frames at 1 FPS (adjust as needed)
                    videoInterval = window.setInterval(() => {
                        if (ctx && videoElement.videoWidth) {
                            canvas.width = videoElement.videoWidth * 0.5; // Scale down for bandwidth
                            canvas.height = videoElement.videoHeight * 0.5;
                            ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
                            const base64 = canvas.toDataURL('image/jpeg', 0.5).split(',')[1];
                            
                            sessionPromise.then(session => session.sendRealtimeInput({
                                media: { mimeType: 'image/jpeg', data: base64 }
                            }));
                        }
                    }, 1000);
                }
            },
            onmessage: async (message: LiveServerMessage) => {
                 // Transcription Handling
                 if (message.serverContent?.inputTranscription) {
                     currentInputTranscription += message.serverContent.inputTranscription.text;
                     onTranscription(currentInputTranscription, 'user', false);
                 }
                 if (message.serverContent?.outputTranscription) {
                     currentOutputTranscription += message.serverContent.outputTranscription.text;
                     onTranscription(currentOutputTranscription, 'ai', false);
                 }

                 const isTurnComplete = message.serverContent?.turnComplete;
                 const isInterrupted = message.serverContent?.interrupted;

                 if (isTurnComplete || isInterrupted) {
                     if (currentInputTranscription) {
                         onTranscription(currentInputTranscription, 'user', true);
                         currentInputTranscription = '';
                     }
                     if (currentOutputTranscription) {
                         onTranscription(currentOutputTranscription, 'ai', true);
                         currentOutputTranscription = '';
                     }
                 }
                 
                 // Audio Handling
                 const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                 if (base64Audio) {
                    nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                    const audioBuffer = await decodeAudioData(
                        base64ToUint8Array(base64Audio),
                        outputAudioContext
                    );
                    
                    const source = outputAudioContext.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputAudioContext.destination);
                    source.start(nextStartTime);
                    nextStartTime += audioBuffer.duration;
                    
                    onAudioData(audioBuffer);
                 }
            },
            onclose: () => {
                console.log("Live Session Closed");
                onClose();
                inputAudioContext.close();
                outputAudioContext.close();
                stream.getTracks().forEach(t => t.stop());
                if (videoInterval) clearInterval(videoInterval);
            },
            onerror: (err) => {
                console.error("Live Session Error", err);
            }
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: mode === 'partner' ? 'Aoede' : 'Zephyr' } }
            },
            systemInstruction: systemInstruction,
            inputAudioTranscription: {}, 
            outputAudioTranscription: {},
        }
    });

    return sessionPromise;
};