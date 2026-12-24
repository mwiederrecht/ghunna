/** Compare the public verse entry point with the configured Qālūn profile,
 * including both independently aligned neighbors and all three modes. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { QALUN } from "../../src/riwayah.js";
import { tokenize } from "../../src/tokenizer.js";
import { annotateVerse } from "../../src/verse.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { annotateQalunPartial } from "../../src/riwayat/qalun/engine.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const second = line.indexOf("|", line.indexOf("|") + 1);
  source.set(line.slice(0, second), line.slice(second + 1));
}
const started = Date.now(), failures: string[] = [];
const selectedRules = new Set(["ya-idafah", "ya-zaidah", "sila-ha-kinayah", "qasr-ha-kinayah", "sila-mim-jam", "izhar-riwayah", "hamzatayn-kalima", "hamzatayn-kalimatayn", "imala-kubra", "taqlil"]);
const continueRules = new Map<string, number>();
let readings = 0, annotations = 0;
for (const { sura_no: surah, aya_no: ayah } of rows) {
  const text = corpus.get(surah, ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
  const followingText = corpus.get(surah, ayah + 1), precedingText = ayah > 1 ? corpus.get(surah, ayah - 1) : undefined;
  const nextSurah = !followingText && corpus.get(surah + 1, 1) ? surah + 1 : undefined;
  const aligned = alignedTanzilWords(corpus, source, surah, ayah);
  const following = followingText ? alignedTanzilWords(corpus, source, surah, ayah + 1) : undefined;
  const preceding = precedingText ? alignedTanzilWords(corpus, source, surah, ayah - 1) : undefined;
  for (const mode of ["continue", "stop", "both"] as const) {
    try {
      const publicResult = annotateVerse(surah, ayah, { riwayah: QALUN, corpus, mode }).annotations;
      const direct = annotateQalunPartial(tokens, { riwayah: QALUN, verseRef: { surah, ayah }, mode,
        ...(aligned ? { alignedSourceWords: aligned } : {}), ...(followingText ? { followingText } : {}),
        ...(precedingText ? { precedingText } : {}), ...(following ? { alignedFollowingWords: following } : {}),
        ...(preceding ? { alignedPrecedingWords: preceding } : {}), ...(nextSurah ? { nextSurah } : {}) });
      if (JSON.stringify(publicResult) !== JSON.stringify(direct)) throw new Error("public and direct annotations differ");
      const size = [...text].length;
      if (publicResult.some((item) => item.range[0] < 0 || item.range[0] >= item.range[1] || item.range[1] > size)) throw new Error("nonlocal range");
      annotations += publicResult.length;
      if (mode === "continue") for (const item of publicResult) if (selectedRules.has(item.rule))
        continueRules.set(item.rule, (continueRules.get(item.rule) ?? 0) + 1);
    } catch (error) { if (failures.length < 30) failures.push(`${surah}:${ayah}:${mode}: ${String(error)}`); }
    readings++;
  }
}
console.log(JSON.stringify({ verses: rows.length, readings, annotations, continueRules: Object.fromEntries(continueRules), failures, elapsedMs: Date.now() - started }, null, 2));
if (failures.length) process.exitCode = 1;
