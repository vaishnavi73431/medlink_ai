
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { ChatMessage } from "../types";

// Initialize the Gemini API client
// The API key is guaranteed to be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Chat with the AI Health Guide.
 * Uses gemini-3-pro-preview for complex reasoning and persona.
 */
export const sendChatMessage = async (
  history: ChatMessage[],
  newMessage: string
): Promise<string> => {
  try {
    const model = "gemini-3-pro-preview";
    const systemInstruction = `You are MedLinkAI's Personal Health Guide. 
    Your persona is warm, encouraging, and slightly gamified (referencing quests, XP, and the user's 'Tree House').
    You help users track health, give wellness advice, and interpret their mood.
    Keep responses concise (under 100 words) unless asked for details.
    Encourage the user to complete their daily quests.`;

    // Convert internal message format to Gemini API format if needed,
    // but for simple one-off generation with context, we can just append history or use chat session.
    // Here we recreate a fresh chat session for simplicity in this stateless service, 
    // but in a real app you'd maintain the session object.
    
    const chat = ai.chats.create({
      model,
      config: { systemInstruction },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const response = await chat.sendMessage({ message: newMessage });
    return response.text || "I'm having trouble connecting to the health network. Try again?";
  } catch (error) {
    console.error("Chat error:", error);
    return "Sorry, I couldn't process that right now.";
  }
};

/**
 * Analyze an uploaded image for quest verification.
 * Uses gemini-3-pro-preview for high quality image understanding.
 */
export const analyzeQuestImage = async (
  base64Image: string,
  mimeType: string,
  questPrompt: string
): Promise<{ verified: boolean; feedback: string }> => {
  try {
    const model = "gemini-3-pro-preview";
    
    const prompt = `You are a game referee for a health app. 
    The user is trying to complete this quest: "${questPrompt}".
    Analyze the image provided. 
    Does it reasonably look like proof of this task? 
    If yes, return 'verified: true'. If no, explain why gently.
    
    Output JSON format: { "verified": boolean, "feedback": string }`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verified: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING },
          },
          required: ["verified", "feedback"],
        }
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    return JSON.parse(resultText);

  } catch (error) {
    console.error("Vision error:", error);
    return { verified: false, feedback: "I couldn't verify the image due to a connection error." };
  }
};

/**
 * Transcribe user audio to text.
 * Uses gemini-2.5-flash for fast audio understanding.
 */
export const transcribeAudio = async (audioBase64: string): Promise<string> => {
  try {
    const model = "gemini-2.5-flash";
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "audio/webm", // Browser MediaRecorder typically produces webm
              data: audioBase64
            }
          },
          { text: "Transcribe exactly what is said in this audio. Do not add any commentary." }
        ]
      }
    });
    return response.text || "";
  } catch (error) {
    console.error("Transcription error:", error);
    return "";
  }
};

/**
 * Generate speech from text (TTS).
 * Uses gemini-2.5-flash-preview-tts.
 */
export const generateSpeech = async (text: string): Promise<ArrayBuffer | null> => {
  try {
    const model = "gemini-2.5-flash-preview-tts";
    
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text }],
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore, Puck, Charon, Fenrir, Zephyr
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return null;

    // Decode base64 to ArrayBuffer
    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;

  } catch (error) {
    console.error("TTS error:", error);
    return null;
  }
};

// Helper for PCM decoding from Gemini API
async function decodePCM(
  data: ArrayBuffer,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Helper to play audio buffer
export const playAudioBuffer = async (audioData: ArrayBuffer) => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
    
    // Use manual PCM decoding instead of decodeAudioData
    const audioBuffer = await decodePCM(audioData, audioContext, 24000, 1);
    
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start(0);
  } catch (e) {
    console.error("Audio playback error", e);
  }
};
