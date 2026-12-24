/** Inventory unclassified potential clear readings of feminine tāʾ or,
 * with --ra, jussive rāʾ before lām. Printed assimilation hints are never
 * used as evidence for lexical membership. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { JEEM, LAM, REH, SAD, SEEN, TEH, THEH, ZAH, ZAIN } from "../../src/chars.js";
import { QALUN } from "../../src/riwayah.js";
import { tokenize } from "../../src/tokenizer.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { nextConsonant } from "../../src/riwayat/common/reading-rules.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../../src/riwayat/qalun/reading.js";
import { qalunClearConsonants } from "../../src/riwayat/qalun/clear-consonants.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const b = line.indexOf("|", line.indexOf("|") + 1);
  source.set(line.slice(0, b), line.slice(b + 1));
}
const ra = process.argv.includes("--ra");
const following = new Set(ra ? [LAM] : [SEEN, THEH, SAD, ZAIN, ZAH, JEEM]), groups = new Map<string, { count: number; refs: string[] }>();
let alreadyNamed = 0;
for (const { sura_no: surah, aya_no: ayah } of rows) {
  const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
  const aligned = alignedTanzilWords(corpus, source, surah, ayah);
  const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")),
    { riwayah: QALUN, verseRef: { surah, ayah }, ...(aligned ? { alignedSourceWords: aligned } : {}) });
  for (const [index, item] of reading.items.entries()) {
    if (item.kind !== "consonant" || item.base !== (ra ? REH : TEH) || !item.sakin || item.geminated) continue;
    const next = nextConsonant(reading, index);
    if (!next || next.sound.kind !== "consonant" || !following.has(next.sound.base) || next.sound.origin.word === item.origin.word) continue;
    if (qalunClearConsonants(reading, item, next.sound)) { alreadyNamed++; continue; }
    const stem = reading.items.filter((sound) => (sound.kind === "consonant" || sound.kind === "hamzah") && sound.origin.word === item.origin.word)
      .map((sound) => sound.kind === "consonant" || sound.kind === "hamzah" ? `${sound.base?.toString(16) ?? "hamza"}:${sound.sourceVowel ?? "-"}` : "").join(" ");
    const key = `${stem} / ${next.sound.base.toString(16)}`, group = groups.get(key) ?? { count: 0, refs: [] };
    group.count++;
    if (group.refs.length < 3) group.refs.push(`${surah}:${ayah}:${item.origin.word}`);
    groups.set(key, group);
  }
}
console.log(JSON.stringify({ verses: rows.length, alreadyNamed, unclassified: [...groups].sort((a, b) => b[1].count - a[1].count).slice(0, 80) }, null, 2));
