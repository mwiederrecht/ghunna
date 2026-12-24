import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("different-vowel hamzahs through the verse API", () => {
  it("names the changed second hamzah and suppresses the junction at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of [{ surah: 2, ayah: 12, word: 12 }, { surah: 2, ayah: 132, word: 3 },
      { surah: 2, ayah: 141, word: 18 }, { surah: 5, ayah: 15, word: 16 }]) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const first = verse.words[site.word - 1]!, second = verse.words[site.word]!;
      const result = annotateVerse(site.surah, site.ayah, { riwayah: QALUN, corpus });
      const pairs = result.annotations.filter((a) => a.rule === "hamzatayn-kalimatayn");
      expect(pairs.some((a) => a.range[0] >= second.start && a.range[1] <= second.end), `${site.surah}:${site.ayah}:${site.word}`).toBe(true);
      expect(pairs.some((a) => a.range[0] >= first.start && a.range[0] < first.end), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
      const stopped = annotateVerse(site.surah, site.ayah, { riwayah: QALUN, corpus, stopAt: site.word - 1 });
      expect(stopped.annotations.some((a) => a.rule === "hamzatayn-kalimatayn" && a.range[0] >= second.start && a.range[1] <= second.end)).toBe(false);
    }
  });
});
