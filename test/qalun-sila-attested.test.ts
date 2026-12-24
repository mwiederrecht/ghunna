import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { HEH } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("attested Qālūn hāʾ links", () => {
  it("names the link in the cited words and drops it at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, word] of [[2, 95, 16], [2, 247, 30], [6, 142, 24]] as const) {
      const verse = tokenize(corpus.get(surah, ayah)!, { profile: "kfgqpc" }), target = verse.words[word]!;
      const heh = target.letters.filter((letter) => letter.base === HEH).at(-1)!;
      for (const boundary of [{}, { stopAt: word - 1 }, { stopAt: word }]) {
        const result = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, ...boundary });
        expect(result.annotations.some((item) => item.rule === "sila-ha-kinayah" && item.range[0] === heh.start), `${surah}:${ayah}`).toBe(!("stopAt" in boundary && boundary.stopAt === word));
      }
    }
    const verse = tokenize(corpus.get(2, 1)!, { profile: "kfgqpc" }), near = verse.words[5]!;
    expect(annotateVerse(2, 1, { corpus, riwayah: QALUN }).annotations.some((item) => item.rule === "sila-ha-kinayah" && item.range[0] >= near.start && item.range[0] < near.end)).toBe(false);
  });
});
