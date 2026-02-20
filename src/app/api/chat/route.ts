import { NextRequest, NextResponse } from "next/server";
import { getEmbedding, generateChatResponse } from "@/lib/ai";
import { vectorIndex, initVectorStore } from "@/lib/vector";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const { prompt } = await req.json();
        if (!prompt) return NextResponse.json({ error: "Missing prompt" }, { status: 400 });

        // Ensure Vector DB is initialized
        await initVectorStore();

        // 1. Get embedding for the user's query
        const queryEmbedding = await getEmbedding(prompt);

        // 2. Query the vector database for top 5 most relevant chunks
        const searchResults = await vectorIndex.queryItems(queryEmbedding, prompt, 5);

        // 3. Extract the text content from the metadata
        const contextTexts = searchResults
            .filter(item => item.score > 0.7)
            .map(item => item.item.metadata.content as string);

        const contextStr = contextTexts.length > 0
            ? contextTexts.join("\n\n---\n\n")
            : "No relevant notes found in your Second Brain for this topic.";

        // 4. Construct the prompt with context
        const augmentedPrompt = `
You are the user's personal "Second Brain" assistant. Your memory consists of the user's personal notes, PDFs, and saved links.
Answer the user's question conversationally, drawing ONLY from the following context paragraphs. 

If the context contains relevant information, weave it naturally into your answer. 
Also, if there happens to be a "forgotten idea" or connection within the context that relates to their query, proactively point it out!
If the context has no relevant information, just say you don't have any notes on that topic yet.

CONTEXT FROM USER'S NOTES:
${contextStr}

USER QUERY:
${prompt}
`;

        // 5. Generate response
        const responseText = await generateChatResponse(augmentedPrompt);

        return NextResponse.json({ response: responseText });
    } catch (error) {
        console.error("Chat API Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
