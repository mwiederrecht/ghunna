/** Printed ṣilah signs are compared only after the lexical sound policy runs. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { HEH, SMALL_WAW, SMALL_YEH } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { QALUN } from "../../src/riwayah.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { withHaKinayah } from "../../src/riwayat/common/ha-kinayah.js";
import { withHadihiSila } from "../../src/riwayat/common/demonstrative-ha.js";
import { qalunHaPolicy } from "../../src/riwayat/qalun/ha-kinayah.js";
import { qalunReading } from "../../src/riwayat/qalun/reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1);
  source.set(line.slice(0, b), line.slice(b + 1));
}
const counts = new Map<string, number>(), examples = new Map<string, string[]>();
let markedTotal = 0, markedUnclassified = 0;
const unclassifiedExamples: string[] = [];
for (const row of rows) {
  const text = corpus.get(row.sura_no, row.aya_no)!, verse = tokenize(text, { profile: "kfgqpc" });
  const aligned = alignedTanzilWords(corpus, source, row.sura_no, row.aya_no);
  const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")),
    { ...(aligned ? { alignedSourceWords: aligned } : {}), verseRef: { surah: row.sura_no, ayah: row.aya_no }, riwayah: QALUN });
  // Both kinds of hāʾ have independently derived links in the profile.
  const derived = withHadihiSila(withHaKinayah(reading, qalunHaPolicy(QALUN)));
  const classified = new Set<string>();
  for (const item of derived.items) {
    if (item.kind !== "consonant" || !item.haKinayah) continue;
    classified.add(`${item.origin.word}:${item.origin.letter}`);
    const next = verse.words[item.origin.word]?.letters[item.origin.letter + 1];
    const marked = !!next && [SMALL_WAW, SMALL_YEH].includes(next.base);
    const key = `${item.haKinayah}:${marked ? "marked" : "unmarked"}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    const refs = examples.get(key) ?? [];
    if (refs.length < 8) refs.push(`${row.sura_no}:${row.aya_no}:${item.origin.word}:${item.origin.letter}`);
    examples.set(key, refs);
  }
  // This is coverage evidence only: the printed mark is not fed back into
  // the lexical classifier or the reading.
  for (const word of verse.words) for (let i = 0; i + 1 < word.letters.length; i++) {
    if (word.letters[i]?.base !== HEH || ![SMALL_WAW, SMALL_YEH].includes(word.letters[i + 1]?.base ?? -1)) continue;
    markedTotal++;
    if (!classified.has(`${word.index}:${i}`)) {
      markedUnclassified++;
      if (unclassifiedExamples.length < 12) unclassifiedExamples.push(`${row.sura_no}:${row.aya_no}:${word.index}:${i}`);
    }
  }
}
console.log(JSON.stringify({ verses: rows.length, counts: Object.fromEntries(counts), markedTotal, markedUnclassified, unclassifiedExamples,
  examples: Object.fromEntries(examples) }, null, 2));
