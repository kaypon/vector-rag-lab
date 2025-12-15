import { promises as fs } from "node:fs";
import path from "node:path";

export async function readAllDocs(dir: string): Promise<{ id: string; text: string }[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = entries.filter((e) => e.isFile()).map((e) => e.name);

  const out: { id: string; text: string }[] = [];
  for (const f of files) {
    const full = path.join(dir, f);
    const text = await fs.readFile(full, "utf8");
    // docId = filename without extension
    const id = f.replace(/\.[^.]+$/, "");
    out.push({ id, text });
  }
  return out;
}