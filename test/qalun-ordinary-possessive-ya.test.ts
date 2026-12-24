import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { YEH } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("ordinary possessive yāʾs", () => {
  it("names the established sounded yāʾ in the verse API", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, word] of [[2, 37, 10], [2, 39, 3], [10, 72, 7], [16, 27, 6], [18, 51, 3], [28, 62, 4]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), target = verse.words[word]!;
      const last = target.letters.at(-1)!;
      expect(last.base, `${surah}:${ayah}`).toBe(YEH);
      for (const boundary of [{}, { stopAt: word - 1 }]) {
        const result = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, ...boundary });
        expect(result.annotations.some((item) => item.rule === "ya-idafah" && item.range[0] === last.start), `${surah}:${ayah}`).toBe(true);
      }
      const stopped = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, stopAt: word });
      expect(stopped.annotations.some((item) => item.rule === "ya-idafah" && item.range[0] === last.start && item.wajh?.selected === "fath"), `${surah}:${ayah}`).toBe(false);
    }
  });
});

describe("ordinary possessive yāʾs", () => {
  it("names the resolved yāʾ without changing the stopped reading", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, word] of [[2, 124, 17], [3, 20, 4], [6, 80, 2], [2, 185, 2], [10, 104, 8], [18, 72, 8], [7, 142, 17], [5, 27, 6],
      [2, 257, 15], [6, 20, 8], [20, 26, 3], [26, 12, 4]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), last = verse.words[word]!.letters.at(-1)!;
      expect(last.base, `${surah}:${ayah}`).toBe(YEH);
      for (const boundary of [{}, { stopAt: word - 1 }]) {
        const result = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, ...boundary });
        expect(result.annotations.some((item) => item.rule === "ya-idafah" && item.range[0] === last.start), `${surah}:${ayah}`).toBe(true);
      }
      const stopped = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, stopAt: word });
      expect(stopped.annotations.some((item) => item.rule === "ya-idafah" && item.range[0] === last.start && item.wajh?.selected === "fath"), `${surah}:${ayah}`).toBe(false);
    }
    const text = corpus.get(2, 124)!, verse = tokenize(text, { profile: "kfgqpc" }), near = verse.words[2]!;
    expect(annotateVerse(2, 124, { corpus, riwayah: QALUN }).annotations.some((item) => item.rule === "ya-idafah" && item.range[0] >= near.start && item.range[0] < near.end)).toBe(false);
  });
});
