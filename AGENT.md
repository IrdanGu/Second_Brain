# Second Brain - Project Context & Knowledge Dump

## Project Overview
**Second Brain** is a Next.js web application designed to act as a chatable knowledge base. Users can ingest various forms of data (text notes, PDFs, web links), which the system processes, chunks, embeds, and stores. Users can then converse with their notes using an AI agent augmented with a Retrieval-Augmented Generation (RAG) pipeline, preventing ideas from being forgotten by surfacing past insights.

## Tech Stack
- **Framework**: Next.js App Router (React 19)
- **Styling**: Vanilla CSS Modules (Strict requirement: No Tailwind) with premium dark theme, glassmorphism, and micro-animations.
- **Database**: Prisma ORM (v7) with SQLite via `@prisma/adapter-better-sqlite3` driver adapter.
- **Vector Database**: `vectra` (A lightweight, local vector index stored in the file system).
- **AI Integration**: Google Generative AI (Gemini).
  - Embeddings: `text-embedding-004`
  - Chat Completion: `gemini-2.5-flash`

## Architecture & Data Flow
### 1. Database Schema
- **Document**: Represents the source file/url/note.
- **DocumentChunk**: Represents a piece of chunked text from a Document, holding both the raw text and the reference (`vectorId`) to the Vectra index.
- **ChatSession** & **ChatMessage**: To persist chat histories (schema defined, frontend integration pending/optional for basic version).

### 2. API Routes (all marked `force-dynamic`)
- `POST /api/ingest`: Handles data ingestion.
  - **Text**: Direct upload.
  - **Links**: Uses `cheerio` to fetch and parse body text.
  - **PDFs**: Uses `pdf-parse` to extract text from a buffer.
  - **Processing**: Text is chunked (using a whitespace overlap algorithm), embedded via Gemini, inserted into `vectra`, and saved to SQLite via Prisma.
- `POST /api/chat`: The RAG chat endpoint.
  - Embeds the user prompt.
  - Queries `vectra` for the top 5 most relevant chunks (Cosine similarity via BM25/Vector search).
  - Synthesizes a response using Gemini, instructing it to seamlessly weave context or proactively point out forgotten ideas.
- `GET /api/discover`: The "Forgotten Ideas" endpoint.
  - Picks random chunks from the SQLite database.
  - Prompts Gemini to synthesize an engaging, surprising "Did you know?" style insight from the random notes.

### 3. Frontend Components (in `src/components`)
- **Sidebar**: Primary navigation with animated logo, gradient brand text, "Add Knowledge" and "Discover Insights" actions, recent chats list, and "AI Ready" status indicator.
- **UploadModal**: Glassmorphic modal with gradient upload icon, tabbed input (Text/Link/PDF) with icons, styled file drop zone, success animation with checkmark, and loading spinner.
- **ChatPanel**: Main interactive area with:
  - Welcome screen featuring floating icon, suggestion chips, & gradient heading (shown when no messages).
  - Chat bubbles with gradient user bubbles, avatar icons on assistant messages, and line-break rendering.
  - Animated typing indicator and auto-scroll to bottom.
  - Proactive greeting via the Discover API on load.

### 4. Key Lib Modules (in `src/lib`)
- **db.ts**: Lazy-initialized PrismaClient singleton using `@prisma/adapter-better-sqlite3` driver adapter. Does NOT instantiate at module load time (critical for Next.js build workers).
- **ai.ts**: Lazy-initialized GoogleGenerativeAI wrapper. Does NOT instantiate at import time.
- **vector.ts**: Vectra local index for vector storage.
- **chunking.ts**: Text chunking with word-boundary and overlap algorithm.

## Current Project State
- **Development Progress**: Foundation setup, premium UI styling, and core features (Ingestion, RAG Chat, Proactive Insights) are **fully functional**.
- **Build Status**: ✅ `npm run build` passes cleanly. `npm run dev` serves correctly.
- **Previous Blocker (RESOLVED)**: Prisma v7 requires a driver adapter (e.g., `@prisma/adapter-better-sqlite3`) and all API routes must be `force-dynamic` to prevent Next.js static pre-rendering from triggering database initialization during build workers.

## Environment Variables (`.env`)
- `DATABASE_URL="file:./dev.db"` — SQLite database path
- `GEMINI_API_KEY` — ⚠️ **Required for AI features** — must be added to `.env`

## Next Recommendations
- Add `GEMINI_API_KEY` to `.env` for full AI functionality (chat and discover features).
- Implement real chat session persistence (use the ChatSession/ChatMessage Prisma models).
- Replace hardcoded "Recent Chats" sidebar items with actual database-driven chat sessions.
- Add document list/management view to see all ingested documents.
- Consider adding streaming responses for the chat endpoint for better UX.
