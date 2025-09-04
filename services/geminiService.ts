
import { GoogleGenAI, Modality } from "@google/genai";
import type { ImageData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Function to convert data URL to base64
const dataUrlToBase64 = (dataUrl: string): string => {
  return dataUrl.split(',')[1];
}

export async function generateProductImage(
    image: ImageData, 
    backgroundPrompt: string
): Promise<string | null> {
    const model = 'gemini-2.5-flash-image-preview';

    const base64ImageData = dataUrlToBase64(image.dataUrl);

    // Construct a detailed prompt for the model
    const fullPrompt = ` place the provide product on a new background described as: "${backgroundPrompt}". The final output should be a high-resolution, high-contrast product advertising images`;
    
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: image.file.type,
                        },
                    },
                    {
                        text: fullPrompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        
        // Find the first image part in the response
        for (const part of response.candidates?.[0]?.content?.parts ?? []) {
            if (part.inlineData) {
                const mimeType = part.inlineData.mimeType;
                const base64ImageBytes = part.inlineData.data;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
        }

        console.warn("No image part found in Gemini response", response);
        return null;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("There was an issue communicating with the AI model.");
    }
}
