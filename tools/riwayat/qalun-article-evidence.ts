/** Compare derived article sounds with the edition's signs only afterwards. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { tokenize } from "../../src/tokenizer.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../../src/riwayat/qalun/reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1);
  source.set(line.slice(0, b), line.slice(b + 1));
}
const counts = new Map<string, number>(), examples = new Map<string, string[]>();
for (const row of rows) {
  const text = corpus.get(row.sura_no, row.aya_no)!, verse = tokenize(text, { profile: "kfgqpc" });
  const aligned = alignedTanzilWords(corpus, source, row.sura_no, row.aya_no);
  const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")),
    { ...(aligned ? { alignedSourceWords: aligned } : {}), verseRef: { surah: row.sura_no, ayah: row.aya_no } });
  for (const item of reading.items) {
    let key: string | undefined;
    if (item.kind === "omitted" && item.reason === "sun-article-lam" && item.mergedInto) {
      const target = verse.words[item.mergedInto.word]?.letters[item.mergedInto.letter];
      key = `solar:${target?.shadda ? "marked" : "unmarked"}`;
    } else if (item.kind === "consonant" && item.article) {
      const original = verse.words[item.origin.word]?.letters[item.origin.letter];
      key = `lunar:${original?.sukun ? "marked" : "unmarked"}`;
    }
    if (!key || !("origin" in item)) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    const refs = examples.get(key) ?? [];
    if (refs.length < 12) refs.push(`${row.sura_no}:${row.aya_no}:${item.origin.word}:${item.origin.letter}`);
    examples.set(key, refs);
  }
}
console.log(JSON.stringify({ verses: rows.length, counts: Object.fromEntries(counts), examples: Object.fromEntries(examples) }, null, 2));
