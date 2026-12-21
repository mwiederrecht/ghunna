/**
 * Loader for Tanzil-format Quran text files (`surah|ayah|text` lines).
 *
 * Tool-side only (Node). The published library gets its corpus through a
 * separate bundled data layer; this loader exists for the drift analysis and
 * diff harness.
 */
import { readFileSync } from "node:fs";

export interface VerseRef {
  surah: number;
  ayah: number;
}

export type Corpus = Map<string, string>; // "surah:ayah" -> text

export function verseKey(surah: number, ayah: number): string {
  return `${surah}:${ayah}`;
}

export function loadTanzilText(path: string): Corpus {
  const raw = readFileSync(path, "utf8");
  const corpus: Corpus = new Map();
  for (const line of raw.split("\n")) {
    const trimmed = line.replace(/\r$/, "");
    if (trimmed === "" || trimmed.startsWith("#")) continue;
    const parts = trimmed.split("|");
    if (parts.length !== 3) {
      // Tanzil footers are `#`-prefixed comments; anything else malformed is a
      // real problem — fail loudly rather than skip.
      throw new Error(`Malformed Tanzil line: ${JSON.stringify(trimmed.slice(0, 80))}`);
    }
    const [s, a, text] = parts as [string, string, string];
    const surah = Number(s);
    const ayah = Number(a);
    if (!Number.isInteger(surah) || !Number.isInteger(ayah) || text.length === 0) {
      throw new Error(`Bad verse line: ${JSON.stringify(trimmed.slice(0, 80))}`);
    }
    const key = verseKey(surah, ayah);
    if (corpus.has(key)) throw new Error(`Duplicate verse ${key}`);
    corpus.set(key, text);
  }
  if (corpus.size !== 6236) {
    throw new Error(`Expected 6236 verses, got ${corpus.size}`);
  }
  return corpus;
}
