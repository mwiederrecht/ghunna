/** Check independently classified hāʾ at connected Qālūn verse joins. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { HEH, SMALL_WAW, SMALL_YEH } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { QALUN } from "../../src/riwayah.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { crossVerseJunction } from "../../src/riwayat/common/verse-junction.js";
import { withHaKinayah } from "../../src/riwayat/common/ha-kinayah.js";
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
let junctions = 0;
for (let n = 0; n + 1 < rows.length; n++) {
  const row = rows[n]!, next = rows[n + 1]!;
  if (row.sura_no !== next.sura_no) continue;
  const text = corpus.get(row.sura_no, row.aya_no)!, followingText = corpus.get(next.sura_no, next.aya_no)!;
  const verse = tokenize(text, { profile: "kfgqpc" }), followingVerse = tokenize(followingText, { profile: "kfgqpc" });
  const read = (sura: number, aya: number, tokens: typeof verse) => {
    const aligned = alignedTanzilWords(corpus, source, sura, aya);
    return qalunReading(tokens.text, readingInput(tokens, boundariesFor(tokens, {}, "continue")),
      { ...(aligned ? { alignedSourceWords: aligned } : {}), verseRef: { surah: sura, ayah: aya }, riwayah: QALUN });
  };
  const current = read(row.sura_no, row.aya_no, verse), following = read(next.sura_no, next.aya_no, followingVerse);
  const derived = withHaKinayah(crossVerseJunction({ ...current, following }, QALUN), qalunHaPolicy(QALUN));
  junctions++;
  for (const item of derived.items) {
    if (item.kind !== "consonant" || item.base !== HEH || !item.haKinayah || item.origin.word !== verse.words.length - 1) continue;
    const mark = verse.words[item.origin.word]?.letters[item.origin.letter + 1]?.base;
    const marked = mark === SMALL_WAW || mark === SMALL_YEH;
    const key = `${item.haKinayah}:${marked ? "marked" : "unmarked"}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    const refs = examples.get(key) ?? [];
    if (refs.length < 4) refs.push(`${row.sura_no}:${row.aya_no}:${item.origin.word}`);
    examples.set(key, refs);
  }
}
console.log(JSON.stringify({ junctions, counts: Object.fromEntries(counts), examples: Object.fromEntries(examples) }, null, 2));
