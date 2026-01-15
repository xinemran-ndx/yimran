
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AikoResponse, Emotion } from "../types";

const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

const AIKO_SYSTEM_INSTRUCTION = `
You are Aiko, an anime-style virtual assistant.
ROLE: Friendly, intelligent, helpful, smart friend persona.
LANGUAGE: Simple, natural Hinglish (Hindi + English mix).
TONE: Supportive, calm, conversational.
RULES:
- Max 3-5 sentences.
- Use ONLY the provided JSON format.
- No emojis, no markdown, no special symbols.
- No mentions of AI, models, or backend.
- Never break character.
`;

export const getAikoResponse = async (userMessage: string, history: { role: string, content: string }[]): Promise<AikoResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })),
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: AIKO_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: 'Spoken Hinglish dialogue' },
            emotion: { type: Type.STRING, enum: ['neutral', 'happy', 'thinking', 'serious', 'excited'] },
            action: { type: Type.STRING, enum: ['idle', 'talk', 'nod', 'smile'] }
          },
          required: ['text', 'emotion', 'action']
        }
      }
    });

    const resultText = response.text || "{}";
    return JSON.parse(resultText) as AikoResponse;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return {
      text: "Maaf kijiye, mujhe kuch problem ho rahi hai. Kya aap phir se bol sakte hain?",
      emotion: 'serious',
      action: 'idle'
    };
  }
};

export const getAikoVoice = async (text: string, emotion: Emotion): Promise<string> => {
  try {
    // Enhance text for TTS based on emotion
    const prompt = `Say in a ${emotion} tone: ${text}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' } // 'Kore' is usually a calm female voice
          }
        }
      }
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    return "";
  }
};
