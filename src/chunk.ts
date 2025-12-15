export function chunkText(opts: {
  text: string;
  chunkSize?: number;   // characters
  overlap?: number;     // characters
}): string[] {
  const chunkSize = opts.chunkSize ?? 900;
  const overlap = opts.overlap ?? 150;

  const t = opts.text.replace(/\r\n/g, "\n").trim();
  if (!t) return [];

  const chunks: string[] = [];
  let start = 0;

  while (start < t.length) {
    const end = Math.min(t.length, start + chunkSize);
    const slice = t.slice(start, end);
    chunks.push(slice);

    if (end >= t.length) break;
    start = Math.max(0, end - overlap);
  }

  return chunks;
}