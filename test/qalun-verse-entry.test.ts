import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { annotateQalunPartial } from "../src/riwayat/qalun/engine.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
}));

describe("Qālūn through annotateVerse", () => {
  it("uses both aligned neighbors and agrees with the direct profile in all modes", () => {
    for (const [surah, ayah] of [[2, 6], [2, 35], [2, 48], [14, 30], [19, 2]] as const) {
      const text = corpus.get(surah, ayah)!, followingText = corpus.get(surah, ayah + 1)!, precedingText = corpus.get(surah, ayah - 1)!;
      const alignedSourceWords = alignedTanzilWords(corpus, source, surah, ayah)!;
      const alignedFollowingWords = alignedTanzilWords(corpus, source, surah, ayah + 1)!;
      const alignedPrecedingWords = alignedTanzilWords(corpus, source, surah, ayah - 1)!;
      for (const mode of ["continue", "stop", "both"] as const) {
        const direct = annotateQalunPartial(tokenize(text, { profile: "kfgqpc" }), { riwayah: QALUN, verseRef: { surah, ayah },
          alignedSourceWords, alignedFollowingWords, alignedPrecedingWords, followingText, precedingText, mode });
        expect(annotateVerse(surah, ayah, { riwayah: QALUN, corpus, mode }).annotations, `${surah}:${ayah}:${mode}`).toEqual(direct);
      }
    }
  });
  it("labels tanwīn's meeting with the next verse only in connection", () => {
    for (const [ayah, rule] of [[6, "idgham-bighunnah"], [35, "ikhfa-haqiqi"], [48, "idgham-bighunnah"]] as const) {
      const continued = annotateVerse(2, ayah, { riwayah: QALUN, corpus, mode: "continue" });
      const last = tokenize(continued.text, { profile: "kfgqpc" }).words.at(-1)!;
      const atEnd = (a: typeof continued.annotations[number]) => a.rule === rule && a.range[0] >= last.start && a.range[1] <= last.end;
      expect(continued.annotations.some(atEnd), `2:${ayah}`).toBe(true);
      expect(annotateVerse(2, ayah, { riwayah: QALUN, corpus, mode: "stop" }).annotations.some(atEnd)).toBe(false);
      expect(annotateVerse(2, ayah, { riwayah: QALUN, corpus, mode: "both" }).annotations.filter(atEnd))
        .toContainEqual(expect.objectContaining({ appliesIn: "wasl" }));
    }
  });
});
