import "dotenv/config";

import { makeOpenAI } from "./openai.js";
import { makeChroma } from "./chroma.js";
import { retrieve } from "./retrieve.js";
import { promises as fs } from "node:fs";

type EvalItem = {
  id: string;
  question: string;
  expectedDocId: string;      // which doc SHOULD contain the answer
};

const EVAL_PATH = new URL("../data/eval/evalset.json", import.meta.url).pathname;

async function main() {
  const openai = makeOpenAI();
  const chroma = makeChroma();
  const embedModel = process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small";

  const raw = await fs.readFile(EVAL_PATH, "utf8");
  const items: EvalItem[] = JSON.parse(raw);

  let hit = 0;

  for (const item of items) {
    const hits = await retrieve({
      openai,
      chroma,
      embedModel,
      query: item.question,
      topK: 5
    });

    const retrievedDocIds = new Set(hits.map((h) => String(h.metadata.docId)));
    const ok = retrievedDocIds.has(item.expectedDocId);

    if (ok) hit++;

    console.log(
      JSON.stringify(
        {
          id: item.id,
          question: item.question,
          expectedDocId: item.expectedDocId,
          retrievedDocIds: [...retrievedDocIds],
          pass: ok
        },
        null,
        2
      )
    );
  }

  const hitRate = hit / Math.max(1, items.length);

  console.log(
    "\n" +
      JSON.stringify(
        {
          total: items.length,
          retrievalHit: hit,
          retrievalHitRate: Number(hitRate.toFixed(3))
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