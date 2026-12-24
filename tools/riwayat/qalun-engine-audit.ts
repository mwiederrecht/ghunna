/** Exercise the experimental composition, not a claim of lexical completeness. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { tokenize } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { annotateQalunPartial } from "../../src/riwayat/qalun/engine.js";
import { HAMZA_FAMILY } from "../../src/chars.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const second = line.indexOf("|", line.indexOf("|") + 1);
  source.set(line.slice(0, second), line.slice(second + 1));
}
const started = Date.now(), failures: string[] = [];
let readings = 0, annotations = 0;
for (const row of rows) {
  const { sura_no: surah, aya_no: ayah } = row, text = corpus.get(surah, ayah)!;
  const tokens = tokenize(text, { profile: "kfgqpc" });
  const aligned = alignedTanzilWords(corpus, source, surah, ayah);
  const followingText = corpus.get(surah, ayah + 1), precedingText = ayah > 1 ? corpus.get(surah, ayah - 1) : undefined;
  const followingAligned = followingText ? alignedTanzilWords(corpus, source, surah, ayah + 1) : undefined;
  const precedingAligned = precedingText ? alignedTanzilWords(corpus, source, surah, ayah - 1) : undefined;
  const opts = { verseRef: { surah, ayah }, ...(aligned ? { alignedSourceWords: aligned } : {}),
    ...(followingText ? { followingText } : {}), ...(precedingText ? { precedingText } : {}),
    ...(followingAligned ? { alignedFollowingWords: followingAligned } : {}), ...(precedingAligned ? { alignedPrecedingWords: precedingAligned } : {}) };
  for (const mode of ["continue", "stop", "both"] as const) {
    try {
      const found = annotateQalunPartial(tokens, { ...opts, mode });
      const n = [...text].length;
      if (found.some((a) => a.range[0] < 0 || a.range[1] <= a.range[0] || a.range[1] > n)) throw new Error("invalid annotation range");
      if (found.some((a) => a.rule === "silent" && tokens.words.some((word) => word.letters.some((letter) =>
        letter.start === a.range[0] && HAMZA_FAMILY.has(letter.base))))) throw new Error("silent label on hamzah seat");
      annotations += found.length;
    } catch (error) {
      if (failures.length < 30) failures.push(`${surah}:${ayah}:${mode}: ${String(error)}`);
    }
    readings++;
  }
}
console.log(JSON.stringify({ verses: corpus.size, readings, annotations, elapsedMs: Date.now() - started, failures }, null, 2));
if (failures.length) process.exitCode = 1;
