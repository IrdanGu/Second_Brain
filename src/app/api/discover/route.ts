import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { generateChatResponse } from "@/lib/ai";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        const prisma = getDb();

        // Get 3 random chunks from the DB
        const chunkCount = await prisma.documentChunk.count();

        if (chunkCount === 0) {
            return NextResponse.json({ response: "You haven't added any notes to your Second Brain yet. Add some knowledge first!" });
        }

        // SQLite doesn't have an easy random function via Prisma directly without raw query, so we'll fetch all IDs and pick 3. 
        // This is fine for small DBs.
        const chunks = await prisma.documentChunk.findMany({
            select: { id: true }
        });

        // Pick up to 3 random chunks
        const selectedIds = chunks
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map(c => c.id);

        const randomChunks = await prisma.documentChunk.findMany({
            where: { id: { in: selectedIds } },
            include: { document: true }
        });

        const contextTexts = randomChunks.map(c => `From Document: "${c.document.title}"\nContent: ${c.content}`);
        const contextStr = contextTexts.join("\n\n---\n\n");

        const prompt = `
You are the user's personal "Second Brain" assistant.
I have randomly pulled the following excerpts from the user's past notes.
Your task is to synthesize them into a surprising, thought-provoking "forgotten insight" or explore an interesting connection between them.

Give the user a "Did you know?" or "Here's an idea you might have forgotten..." style response. Make it conversational, engaging, and brief (2-3 paragraphs max).

EXCERPTS FROM USER'S NOTES:
${contextStr}
`;

        const responseText = await generateChatResponse(prompt);

        return NextResponse.json({ response: responseText });
    } catch (error) {
        console.error("Discovery API Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
