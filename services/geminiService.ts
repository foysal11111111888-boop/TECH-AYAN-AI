
import { GoogleGenAI } from "@google/genai";

// This function simulates an API call for development without a real API key.
// const mockGenerateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
//   console.log(`Generating image with prompt: "${prompt}" and aspect ratio: ${aspectRatio}`);
//   return new Promise(resolve => {
//     setTimeout(() => {
//       const width = aspectRatio === '1:1' ? 512 : aspectRatio === '9:16' ? 288 : 512;
//       const height = aspectRatio === '1:1' ? 512 : aspectRatio === '9:16' ? 512 : 288;
//       resolve(`https://picsum.photos/${width}/${height}?random=${Math.random()}`);
//     }, 2000);
//   });
// };

// TODO: Integrate real AI API here. The mock function is for demonstration.
// The below function is the actual implementation for the Gemini API.
export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
    try {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
            },
        });
        
        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            throw new Error("Image generation failed, no images returned.");
        }
    } catch (error) {
        console.error("Error generating image with Gemini:", error);
        throw new Error("Failed to generate image. Please try again.");
    }
};
