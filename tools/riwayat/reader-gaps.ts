/** Which words of a KFGQPC corpus the shared reader leaves to a recitation's
 * own tables: node --import tsx tools/riwayat/reader-gaps.ts shouba/ShoubaData08
 * With no tables at all, every word listed differs from the aligned lexical
 * text, so each needs a row, a family or a possessive yāʾ with its source. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { QALUN } from "../../src/riwayah.js";
import { tokenize } from "../../src/tokenizer.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { isPronominalHa } from "../../src/riwayat/common/pronominal-ha.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { PLAIN_EXCEPTIONS } from "../../src/riwayat/common/resolve-word.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { wordReader } from "../../src/riwayat/common/word-reader.js";

const name = process.argv[2];
if (!name) throw new Error("usage: reader-gaps.ts FOLDER/FILE (without .json), below vendor/riwayat/kfgqpc");
const rows = JSON.parse(readFileSync(`vendor/riwayat/kfgqpc/${name}.json`, "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);
const source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
}));
const read = wordReader({ params: QALUN, words: [], families: [], exceptions: PLAIN_EXCEPTIONS, haPolicy: () => ({ isKinayah: isPronominalHa }) });
const gaps = new Map<string, { count: number; first: string }>();
let words = 0, unread = 0;
for (const { sura_no: surah, aya_no: ayah } of rows) {
  const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), aligned = alignedTanzilWords(corpus, source, surah, ayah);
  const reading = read(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah, ayah }, ...(aligned ? { alignedSourceWords: aligned } : {}) });
  words += verse.words.length;
  for (const index of new Set(reading.items.flatMap((item) => item.kind === "unresolved" ? [item.origin.word] : []))) {
    const word = verse.words[index]!, spelling = [...text].slice(word.start, word.end).join("").replace(/[\u06d6-\u06db]/gu, "");
    const known = gaps.get(spelling);
    if (known) known.count++; else gaps.set(spelling, { count: 1, first: `${surah}:${ayah}:${index}` });
    unread++;
  }
}
console.log(`${name}: ${words} words, ${unread} for the recitation's tables in ${gaps.size} spellings`);
for (const [spelling, { count, first }] of [...gaps].sort((a, b) => b[1].count - a[1].count)) console.log(`${count}\t${first}\t${spelling}`);
