/** Inventory as-yet unclassified final hāʾ stems without using printed links. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { HEH, SMALL_WAW, SMALL_YEH } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { QALUN } from "../../src/riwayah.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { qalunHaPolicy } from "../../src/riwayat/qalun/ha-kinayah.js";
import { qalunReading } from "../../src/riwayat/qalun/reading.js";
import { withHadihiSila } from "../../src/riwayat/common/demonstrative-ha.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1);
  source.set(line.slice(0, b), line.slice(b + 1));
}
const groups = new Map<string, { count: number; refs: string[] }>(), policy = qalunHaPolicy(QALUN);
const markedOnly = process.argv.includes("--marked");
for (const row of rows) {
  const text = corpus.get(row.sura_no, row.aya_no)!, verse = tokenize(text, { profile: "kfgqpc" });
  const aligned = alignedTanzilWords(corpus, source, row.sura_no, row.aya_no);
  const reading = withHadihiSila(qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")),
    { ...(aligned ? { alignedSourceWords: aligned } : {}), verseRef: { surah: row.sura_no, ayah: row.aya_no }, riwayah: QALUN }));
  for (const item of reading.items) {
    if (item.kind !== "consonant" || item.base !== HEH || item.haKinayah || !["damma", "kasra"].includes(item.sourceVowel ?? "") || policy.isKinayah(item.origin, reading)) continue;
    // Printed links are used only to select external evidence for review;
    // neither lexical membership nor the reading depends on this flag.
    if (markedOnly && ![SMALL_WAW, SMALL_YEH].includes(verse.words[item.origin.word]?.letters[item.origin.letter + 1]?.base ?? -1)) continue;
    const word = reading.items.filter((sound) => "origin" in sound && sound.origin.word === item.origin.word && (sound.kind === "consonant" || sound.kind === "hamzah"));
    if (word.at(-1) !== item) continue;
    const key = word.map((sound) => sound.kind === "consonant" || sound.kind === "hamzah" ? (sound.base ?? 0).toString(16) : "").join(" ");
    const group = groups.get(key) ?? { count: 0, refs: [] };
    group.count++;
    if (group.refs.length < 3) group.refs.push(`${row.sura_no}:${row.aya_no}:${item.origin.word}`);
    groups.set(key, group);
  }
}
console.log(JSON.stringify({ verses: rows.length, groups: [...groups].sort((a, b) => b[1].count - a[1].count).slice(0, 50) }));
