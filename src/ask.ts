import "dotenv/config";

import { makeOpenAI } from "./openai.js";
import { makeChroma } from "./chroma.js";
import { retrieve } from "./retrieve.js";

function getArg(flag: string): string | null {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return null;
  return process.argv[idx + 1] ?? null;
}

async function main() {
  const question = getArg("--q") || getArg("-q");
  if (!question) {
    console.error('Usage: pnpm ask -- -q "your question"');
    process.exit(1);
  }

  const openai = makeOpenAI();
  const chroma = makeChroma();

  const embedModel = process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small";
  const chatModel = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";

  const hits = await retrieve({
    openai,
    chroma,
    embedModel,
    query: question,
    topK: 5
  });

  const context = hits
    .map((h, i) => `[#${i + 1} | ${h.metadata.docId} | ${h.id}]\n${h.document}`)
    .join("\n\n");

  const prompt = `You are a helpful assistant. Answer the question using ONLY the provided context.
If the context is insufficient, say "I don't have enough information."

Question:
${question}

Context:
${context}
`;

  const completion = await openai.chat.completions.create({
    model: chatModel,
    messages: [{ role: "user", content: prompt }]
  });

  const answer = completion.choices[0]?.message?.content ?? "";

  console.log(
    JSON.stringify(
      {
        question,
        answer,
        retrieved: hits.map((h) => ({
          id: h.id,
          docId: h.metadata.docId,
          distance: h.distance
        }))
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