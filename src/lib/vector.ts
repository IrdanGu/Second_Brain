import { LocalIndex } from 'vectra';
import path from 'path';

// Store the vector database in the root folder of the project
const indexPath = path.join(process.cwd(), 'vector-store');

// Instantiate the index
export const vectorIndex = new LocalIndex(indexPath);

export async function initVectorStore() {
    if (!await vectorIndex.isIndexCreated()) {
        await vectorIndex.createIndex({ version: 1 });
    }
}
