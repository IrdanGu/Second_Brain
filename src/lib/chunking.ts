export function chunkText(text: string, maxChunkSize: number = 1000, overlap: number = 200): string[] {
    const words = text.split(/\s+/);
    const chunks: string[] = [];

    let currentChunk: string[] = [];
    let currentLength = 0;

    for (const word of words) {
        if (currentLength + word.length > maxChunkSize && currentChunk.length > 0) {
            chunks.push(currentChunk.join(" "));

            // Calculate overlap by keeping the last N words roughly equivalent to the overlap size
            let overlapLength = 0;
            const overlapWords: string[] = [];
            for (let i = currentChunk.length - 1; i >= 0; i--) {
                if (overlapLength + currentChunk[i].length > overlap) break;
                overlapWords.unshift(currentChunk[i]);
                overlapLength += currentChunk[i].length + 1;
            }

            currentChunk = [...overlapWords, word];
            currentLength = overlapLength + word.length + 1;
        } else {
            currentChunk.push(word);
            currentLength += word.length + 1; // +1 for space
        }
    }

    if (currentChunk.length > 0) {
        chunks.push(currentChunk.join(" "));
    }

    return chunks.map(c => c.trim()).filter(c => c.length > 0);
}
