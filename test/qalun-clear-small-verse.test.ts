import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { TEH, THEH, THAL } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("clear internal consonants through the verse API", () => {
  it("names ʿudhtu, nabadhtuhā and ūrithtumūhā even when stopped", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, consonant] of [[40, 27, THAL], [44, 19, THAL], [20, 94, THAL], [7, 42, THEH], [43, 72, THEH]] as const) {
      const verse = tokenize(corpus.get(surah, ayah)!, { profile: "kfgqpc" });
      const word = verse.words.find((candidate) => candidate.letters.some((letter, i) => letter.base === consonant && candidate.letters[i + 1]?.base === TEH))!;
      expect(word, `${surah}:${ayah}`).toBeDefined();
      const first = word.letters.find((letter, i) => letter.base === consonant && word.letters[i + 1]?.base === TEH)!;
      for (const boundary of [{}, { stopAt: word.index }, ...(word.index ? [{ stopAt: word.index - 1 }] : [{ startFresh: true }])]) {
        const result = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, ...boundary });
        expect(result.annotations.some((entry) => entry.rule === "izhar-riwayah" && entry.range[0] === first.start), `${surah}:${ayah}`).toBe(true);
      }
    }
  });
});
