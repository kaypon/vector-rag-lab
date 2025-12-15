import type OpenAI from "openai";
import type { ChromaClient } from "chromadb";
import { getCollection } from "./chroma.js";
import { embedMany } from "./openai.js";

export async function retrieve(opts: {
  openai: OpenAI;
  chroma: ChromaClient;
  embedModel: string;
  query: string;
  topK: number;
  where?: Record<string, any>;
}) {
  const collection = await getCollection(opts.chroma);

  const [qEmb] = await embedMany({
    openai: opts.openai,
    model: opts.embedModel,
    inputs: [opts.query]
  });

  const res = await collection.query({
    queryEmbeddings: [qEmb],
    nResults: Math.max(1, Math.min(opts.topK, 20)),
    where: opts.where
  });

  const hits = (res.ids?.[0] ?? []).map((id, i) => ({
    id,
    document: res.documents?.[0]?.[i] ?? "",
    metadata: res.metadatas?.[0]?.[i] ?? {},
    distance: res.distances?.[0]?.[i] ?? null
  }));

  return hits;
}