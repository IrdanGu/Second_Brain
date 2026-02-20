import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getEmbedding } from "@/lib/ai";
import { vectorIndex, initVectorStore } from "@/lib/vector";
import { chunkText } from "@/lib/chunking";
import * as cheerio from "cheerio";
// @ts-ignore
import pdf from "pdf-parse";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const prisma = getDb();
        const formData = await req.formData();
        const type = formData.get("type") as string;
        const title = formData.get("title") as string || "Untitled Document";
        let extractedText = "";
        let sourceUrl: string | undefined = undefined;

        if (type === "TEXT") {
            extractedText = formData.get("content") as string;
        } else if (type === "LINK") {
            sourceUrl = formData.get("content") as string;
            if (!sourceUrl) return NextResponse.json({ error: "Missing link URL" }, { status: 400 });

            const response = await fetch(sourceUrl);
            const html = await response.text();
            const $ = cheerio.load(html);

            // Basic extraction
            $("script, style").remove();
            extractedText = $("body").text().replace(/\s+/g, " ").trim();

            if (!formData.get("title")) { // if we don't have an explicit title, use the page title
                const pageTitle = $("title").text();
                if (pageTitle) formData.set("title", pageTitle);
            }
        } else if (type === "PDF") {
            const file = formData.get("file") as File;
            if (!file) return NextResponse.json({ error: "Missing PDF file" }, { status: 400 });

            const arrayBuffer = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);

            const pdfData = await pdf(buffer);
            extractedText = pdfData.text;
        } else {
            return NextResponse.json({ error: "Invalid document type" }, { status: 400 });
        }

        if (!extractedText.trim()) {
            return NextResponse.json({ error: "No text could be extracted" }, { status: 400 });
        }

        // Save to Database
        const document = await prisma.document.create({
            data: {
                title: formData.get("title") as string || title,
                sourceType: type,
                sourceUrl: sourceUrl,
            }
        });

        // Chunk the text
        const chunks = chunkText(extractedText, 1000, 200);

        // Make sure Vector DB is initialized
        await initVectorStore();

        // Embed and Store Chunks
        for (const chunk of chunks) {
            const embedding = await getEmbedding(chunk);

            // Insert to Vector DB
            const vectorItem = await vectorIndex.insertItem({
                vector: embedding,
                metadata: {
                    documentId: document.id,
                    content: chunk // We might not need to store the raw text if Prisma has it, but it's handy
                }
            });

            // Insert to Prisma
            await prisma.documentChunk.create({
                data: {
                    content: chunk,
                    vectorId: vectorItem.id, // ID returned by vectra
                    documentId: document.id
                }
            });
        }

        return NextResponse.json({ success: true, documentId: document.id, chunksProcessed: chunks.length });
    } catch (error) {
        console.error("Ingestion Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
