/** Compare already-derived partial Qālūn madd outcomes with printed maddah. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { QALUN } from "../../src/riwayah.js";
import { tokenize } from "../../src/tokenizer.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { withCrossHamzas } from "../../src/riwayat/common/cross-hamza.js";
import { withInWordHamzas } from "../../src/riwayat/common/inword-hamza.js";
import { maddRules } from "../../src/riwayat/common/madd.js";
import { qalunReading } from "../../src/riwayat/qalun/reading.js";
import { qalunAnaReading } from "../../src/riwayat/qalun/ana.js";
import { qalunCrossHamzaPolicy } from "../../src/riwayat/qalun/cross-hamza.js";
import { qalunInWordHamzaPolicy } from "../../src/riwayat/qalun/inword-hamza.js";
import type { Reading } from "../../src/riwayat/common/phonology.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const i = line.indexOf("|"), j = line.indexOf("|", i + 1);
  source.set(line.slice(0, j), line.slice(j + 1));
}
const counts = new Map<string, { marked: number; unmarked: number }>();
const examples = new Map<string, string[]>();
let unclassified = 0;
for (const row of rows) {
  const text = corpus.get(row.sura_no, row.aya_no)!, tokens = tokenize(text, { profile: "kfgqpc" });
  const aligned = alignedTanzilWords(corpus, source, row.sura_no, row.aya_no);
  const ref = { surah: row.sura_no, ayah: row.aya_no };
  let reading: Reading = { ...qalunReading(text, readingInput(tokens, boundariesFor(tokens, {}, "continue")),
    { ...(aligned ? { alignedSourceWords: aligned } : {}), verseRef: ref, riwayah: QALUN }), verseRef: ref };
  reading = withCrossHamzas(reading, QALUN, qalunCrossHamzaPolicy);
  reading = withInWordHamzas(reading, QALUN, qalunInWordHamzaPolicy);
  reading = qalunAnaReading(reading, QALUN);
  const annotations = maddRules(reading, QALUN), chars = [...text];
  for (const item of reading.items) {
    if (item.kind !== "vowel" || item.length !== "long" || item.opening || item.cause === "hamza-fasl") continue;
    const annotation = annotations.find((a) => a.range[0] === item.origin.range[0]);
    if (!annotation) { unclassified++; continue; }
    const marked = chars.slice(...item.origin.range).some((ch) => ch.codePointAt(0) === 0x0653);
    const result = counts.get(annotation.rule) ?? { marked: 0, unmarked: 0 };
    result[marked ? "marked" : "unmarked"]++;
    counts.set(annotation.rule, result);
    const key = `${annotation.rule}:${marked ? "marked" : "unmarked"}`, refs = examples.get(key) ?? [];
    if (refs.length < 8) refs.push(`${row.sura_no}:${row.aya_no}:${item.origin.word}:${item.origin.letter}`);
    examples.set(key, refs);
  }
}
console.log(JSON.stringify({ verses: rows.length, unclassified, byRule: Object.fromEntries(counts), examples: Object.fromEntries(examples) }, null, 2));
