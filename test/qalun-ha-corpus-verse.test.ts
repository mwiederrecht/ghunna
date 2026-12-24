import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { HEH } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("corpus-attested Qālūn hāʾ suffixes", () => {
  it("derives links at the cited words and suppresses them at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, word] of [[3, 187, 10], [4, 11, 38], [4, 14, 5]] as const) {
      const verse = tokenize(corpus.get(surah, ayah)!, { profile: "kfgqpc" }), target = verse.words[word]!;
      const heh = target.letters.filter((letter) => letter.base === HEH).at(-1)!;
      for (const boundary of [{}, { stopAt: word - 1 }, { stopAt: word }]) {
        const result = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, ...boundary });
        expect(result.annotations.some((item) => item.rule === "sila-ha-kinayah" && item.range[0] === heh.start), `${surah}:${ayah}:${word}`).toBe(!("stopAt" in boundary && boundary.stopAt === word));
      }
    }
  });
});

describe("Qālūn pronominal hāʾ corpus examples", () => {
  it("finds the links on the current word and drops them at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, word] of [[6, 106, 5], [6, 146, 10], [7, 143, 4], [11, 8, 9]] as const) {
      const verse = tokenize(corpus.get(surah, ayah)!, { profile: "kfgqpc" }), target = verse.words[word]!;
      const heh = target.letters.filter((letter) => letter.base === HEH).at(-1)!;
      for (const boundary of [{}, { stopAt: word - 1 }, { stopAt: word }]) {
        const result = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, ...boundary });
        expect(result.annotations.some((item) => item.rule === "sila-ha-kinayah" && item.range[0] === heh.start), `${surah}:${ayah}:${word}`).toBe(!("stopAt" in boundary && boundary.stopAt === word));
      }
    }
  });
});
