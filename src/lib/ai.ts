import { GoogleGenerativeAI } from "@google/generative-ai";

// Lazy-initialize to avoid crashing during Next.js build workers
let _genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
    if (!_genAI) {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("Missing GEMINI_API_KEY environment variable. Please add it to your .env file.");
        }
        _genAI = new GoogleGenerativeAI(apiKey);
    }
    return _genAI;
}

export async function getEmbedding(text: string): Promise<number[]> {
    const model = getGenAI().getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent(text);
    return result.embedding.values;
}

export async function generateChatResponse(prompt: string): Promise<string> {
    const model = getGenAI().getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    return result.response.text();
}
