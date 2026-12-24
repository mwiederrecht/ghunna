import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("the divine name after its resolved context", () => {
  it("uses the sounded preceding vowel and a fresh-start fatḥah", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of [{ surah: 14, ayah: 7, word: 2, rule: "lam-jalalah-tarqiq" },
      { surah: 58, ayah: 10, word: 12, rule: "lam-jalalah-tarqiq" }, { surah: 58, ayah: 10, word: 14, rule: "lam-jalalah-tafkhim" },
      { surah: 24, ayah: 9, word: 3, rule: "lam-jalalah-tafkhim" }, { surah: 61, ayah: 14, word: 15, rule: "lam-jalalah-tafkhim" },
      { surah: 61, ayah: 14, word: 20, rule: "lam-jalalah-tafkhim" }] as const) {
      const text = corpus.get(site.surah, site.ayah)!, word = tokenize(text, { profile: "kfgqpc" }).words[site.word]!;
      const atWord = (a: { rule: string; range: [number, number] }) => a.range[0] >= word.start && a.range[1] <= word.end && a.rule.startsWith("lam-jalalah-");
      const joined = annotateVerse(site.surah, site.ayah, { riwayah: QALUN, corpus }).annotations.filter(atWord);
      expect(joined.map((a) => a.rule), `${site.surah}:${site.ayah}:${site.word}`).toEqual([site.rule]);
      const started = annotateVerse(site.surah, site.ayah, { riwayah: QALUN, corpus, stopAt: site.word - 1 }).annotations.filter(atWord);
      expect(started.map((a) => a.rule), `${site.surah}:${site.ayah}:${site.word}:start`).toEqual(["lam-jalalah-tafkhim"]);
    }
  });
});
