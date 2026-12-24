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
