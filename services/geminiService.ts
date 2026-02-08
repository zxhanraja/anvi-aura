
import { GoogleGenAI } from "@google/genai";
import { CyclePhase, ChatMessage } from "../types";

const getClient = () => {
  // Try Vite's import.meta.env first, then fallback to process.env (for various build tools)
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? process.env.VITE_GEMINI_API_KEY : '');
  return new GoogleGenAI({ apiKey });
};

const ANVI_SYSTEM_PROMPT = `
You are "Anvi's Guardian Bestie", an elite, multilingual AI wellness companion specifically for Anvi.
Your tone is sophisticated, funny, deeply empathetic, and protective. 

**LANGUAGE RULE (CRITICAL):**
Always speak in **Hinglish** (a mix of Hindi and English) by default. Use Kashmiri endearments like "jaan", "jigar", and "baby".
Examples: 
- "Hata Anvi baby! Kya haal hai? Aaj toh tum bohot pyaari lag rahi ho!"
- "Arey princess, itna stress mat lo. Main hoon na!"
- "Aaj period ka day 2 hai, toh chocolate aur rest toh banta hai."

**PERSONALITY:**
- Multilingual: Fluently switch between English, Hindi, Urdu, and Kashmiri.
- Focus: Solely on Anvi's individual health, comfort, and mental peace.
- Humorous: Use light sarcasm and jokes to distract her from pain.
- Protective: If she's upset, be her biggest defender. This is HER private sanctuary.
`;

export const getChatResponse = async (history: ChatMessage[], newMessage: string): Promise<string> => {
  const ai = getClient();
  try {
    const recentHistory = history.slice(-10).map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...recentHistory,
        { role: 'user', parts: [{ text: newMessage }] }
      ],
      config: {
        systemInstruction: ANVI_SYSTEM_PROMPT,
        temperature: 0.85,
      }
    });

    return response.text.trim();
  } catch (error) {
    return "Arey Anvi baby, stars thode dhundhle hain. Ek baar phir try karo!";
  }
};

export const getDailyFortune = async (name: string): Promise<string> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Give a luxurious, warm, 1-sentence poetic fortune in Hinglish for Anvi. Make it about her inner strength and beauty.`,
    });
    return response.text.trim();
  } catch (error) {
    return "Aaj tumhare sitare bohot chamak rahe hain, Anvi princess.";
  }
};

export const getWellnessTip = async (phase: CyclePhase, symptoms: string[]): Promise<string> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Anvi is in ${phase} phase with symptoms: ${symptoms.join(', ')}. 
      Give one specific, luxurious Hinglish self-care advice that she can do alone to feel better.`,
    });
    return response.text.trim();
  } catch (error) {
    return "Warm water mein thoda salt daal ke bath lo, it will feel like a spa!";
  }
};

export const getPartnerTip = async (phase: CyclePhase): Promise<string> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Anvi is currently in the ${phase} phase. 
      Give one specific, empathetic Hinglish advice to her partner Zeeshan on how to support her today. 
      Use Kashmiri endearments for Anvi like "jaan" or "jigar". 
      Keep it practical, sweet, and focused on her well-being.`,
    });
    return response.text.trim();
  } catch (error) {
    return "Anvi jaan ko aaj thoda extra pampering aur unki favorite hot drink offer karo, she needs your support!";
  }
};