import "dotenv/config";

import path from "node:path";
import { fileURLToPath } from "node:url";

import { makeOpenAI, embedMany } from "./openai.js";
import { makeChroma, getCollection } from "./chroma.js";
import { readAllDocs } from "./fs.js";
import { chunkText } from "./chunk.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// This resolves to: vector-rag-lab/data/docs
const DOCS_DIR = path.resolve(__dirname, "..", "data", "docs");

async function main() {
  const openai = makeOpenAI();
  const chroma = makeChroma();
  const collection = await getCollection(chroma);

  const embedModel = process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small";

  const docs = await readAllDocs(DOCS_DIR);

  const ids: string[] = [];
  const documents: string[] = [];
  const metadatas: Record<string, any>[] = [];

  for (const doc of docs) {
    const chunks = chunkText({ text: doc.text, chunkSize: 900, overlap: 150 });
    chunks.forEach((chunk, i) => {
      ids.push(`${doc.id}::${i}`);
      documents.push(chunk);
      metadatas.push({
        docId: doc.id,
        chunkIndex: i,
        source: "local_docs"
      });
    });
  }

  if (documents.length === 0) {
    console.error("No documents found to ingest.");
    console.error("Expected docs directory:", DOCS_DIR);
    process.exit(1);
  }

  const embeddings = await embedMany({
    openai,
    model: embedModel,
    inputs: documents
  });

  await collection.add({
    ids,
    documents,
    embeddings,
    metadatas
  });

  console.log(
    JSON.stringify(
      {
        ingestedDocs: docs.length,
        ingestedChunks: documents.length,
        collection: process.env.CHROMA_COLLECTION || "rag_lab_chunks"
      },
      null,
      2
    )
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});