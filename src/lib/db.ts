import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import path from 'path'

// Lazy singleton — PrismaClient is NOT instantiated at module load time.
// This is critical for Next.js build workers.
let _prisma: PrismaClient | null = null;

export function getDb(): PrismaClient {
    if (!_prisma) {
        // Resolve the database path from env or default
        let dbUrl = process.env.DATABASE_URL || 'file:./dev.db';
        // Strip 'file:' prefix and resolve to absolute path for better-sqlite3
        if (dbUrl.startsWith('file:')) {
            dbUrl = path.resolve(process.cwd(), dbUrl.slice(5));
        }
        const adapter = new PrismaBetterSqlite3({ url: dbUrl });

        _prisma = new PrismaClient({ adapter });

        // Cache on globalThis to prevent multiple instances in dev (HMR)
        if (process.env.NODE_ENV !== 'production') {
            (globalThis as Record<string, unknown>).__prisma = _prisma;
        }
    }
    return _prisma;
}

// Check globalThis first (for dev HMR)
const cached = (globalThis as Record<string, unknown>).__prisma as PrismaClient | undefined;
if (cached) {
    _prisma = cached;
}
