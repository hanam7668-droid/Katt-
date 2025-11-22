
import { GoogleGenAI } from "@google/genai";
import { Mission, LocationChallenge, Language } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDailyContent = async (
  currentStars: number,
  language: Language
): Promise<{ missions: Mission[]; location?: LocationChallenge }> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const langName = language === 'ru' ? 'Russian' : (language === 'zh' ? 'Chinese' : 'English');

    let prompt = `
      You are the storyteller for a cute cartoon mobile game called "Night Cat: Cozy Adventure". 
      Respond strictly in ${langName}.
      1. Generate 3 fun, whimsical, and easy-to-understand daily missions (e.g., "Catch 5 butterflies", "Hop over 10 chimneys").
      2. Suggest a real-world city or place that is magical or cozy (like "Paris Rooftops", "Kyoto Gardens", "Disneyland", or "Sleepy Village") to serve as today's theme.
      3. Provide a specific landmark in that place.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        systemInstruction: `Return the response in a friendly, cheerful tone in ${langName}. No complex technical jargon. Use emojis if possible.`,
      },
    });

    const text = response.text || "";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    const fallbackMissions: Mission[] = [
      { id: Date.now() + 1, description: language === 'ru' ? "Прыгнуть 50 раз" : (language === 'zh' ? "跳跃50次" : "Jump 50 times"), reward: 50, completed: false },
      { id: Date.now() + 2, description: language === 'ru' ? "Собрать 20 звезд" : (language === 'zh' ? "收集20颗星" : "Collect 20 Stars"), reward: 100, completed: false },
      { id: Date.now() + 3, description: language === 'ru' ? "Напугать птичку" : (language === 'zh' ? "吓跑小鸟" : "Scare a bird"), reward: 75, completed: false },
    ];

    let locationChallenge: LocationChallenge = {
      title: language === 'ru' ? "Волшебный мир" : (language === 'zh' ? "魔法世界" : "Magical World"),
      description: text.slice(0, 150) + "...",
    };

    if (groundingChunks && groundingChunks.length > 0) {
      const mapChunk = groundingChunks.find(c => c.maps);
      if (mapChunk && mapChunk.maps) {
        locationChallenge = {
          title: mapChunk.maps.title || locationChallenge.title,
          description: text.slice(0, 150) + "...",
          mapUrl: mapChunk.maps.uri,
          sourceUrl: mapChunk.maps.placeAnswerSources?.[0]?.uri
        };
      } else {
         const webChunk = groundingChunks.find(c => c.web);
         if (webChunk && webChunk.web) {
            locationChallenge = {
                title: webChunk.web.title || locationChallenge.title,
                description: text.slice(0, 150) + "...",
                sourceUrl: webChunk.web.uri
            }
         }
      }
    }

    return { missions: fallbackMissions, location: locationChallenge };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      missions: [
        { id: 1, description: "Run 1000m", reward: 50, completed: false },
        { id: 2, description: "Dodge 10 Birds", reward: 50, completed: false },
        { id: 3, description: "Play 3 games", reward: 50, completed: false },
      ],
      location: {
        title: "Cozy Bedroom",
        description: "It's raining outside, let's stay in."
      }
    };
  }
};
