import OpenAI from "openai";

export function makeOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY");
  return new OpenAI({ apiKey });
}

export async function embedMany(opts: {
  openai: OpenAI;
  model: string;
  inputs: string[];
}): Promise<number[][]> {
  const res = await opts.openai.embeddings.create({
    model: opts.model,
    input: opts.inputs
  });
  return res.data.map((d) => d.embedding as number[]);
}