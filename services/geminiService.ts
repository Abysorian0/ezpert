
import { GoogleGenAI, Type } from "@google/genai";
import { TaggingResult } from "../types";

export const analyzeArticle = async (content: string): Promise<TaggingResult> => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';

  if (!apiKey) {
    console.error("Gemini API Key is missing.");
    return { tags: ["General"], highlights: [] };
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following text and provide a list of relevant tags (max 5) and identify key topics to highlight. 
      Format the response as JSON with properties "tags" (array of strings) and "highlights" (array of objects with "text" and "topic" strings).
      
      Text: "${content.substring(0, 1000)}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Relevant category tags"
            },
            highlights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  topic: { type: Type.STRING }
                },
                required: ["text", "topic"]
              },
              description: "Segments of text that represent specific business topics"
            }
          },
          required: ["tags", "highlights"]
        }
      }
    });

    const result = JSON.parse(response.text || '{"tags":[], "highlights":[]}');
    return result as TaggingResult;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return { tags: ["General"], highlights: [] };
  }
};
