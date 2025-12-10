import { GoogleGenAI } from "@google/genai";

// Ensure this key is available in your environment variables
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const generateIcebreaker = async (name: string, company: string, bio: string): Promise<string> => {
  if (!apiKey) {
    // Fallback for demo environment if key is missing
    console.warn("API_KEY missing. Using mock response.");
    return `[DEMO] Hey ${name}, I saw your work at ${company} and loved your focus on ${bio.slice(0, 20)}...`;
  }

  try {
    const prompt = `
      You are an expert cold email copywriter. 
      Generate a hyper-personalized, 1-sentence icebreaker for a cold email.
      
      Target: ${name}
      Company: ${company}
      Bio/Context: ${bio}
      
      Rules:
      1. Mention something specific from their bio.
      2. Keep it under 25 words.
      3. Be casual but professional. No "I hope this finds you well".
      4. Return ONLY the sentence.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error('Gemini API Error:', error);
    // Graceful fallback
    return `Hi ${name}, saw you're doing great things at ${company}.`;
  }
};