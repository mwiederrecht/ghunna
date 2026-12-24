import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("the two Qālūn junction choices in their verses", () => {
  it("names iẓhār and idghām at yalhath and irkab, and blocks them at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of [{ surah: 7, ayah: 176, word: 19, parameter: "yalhath" }, { surah: 11, ayah: 42, word: 13, parameter: "irkab" }] as const) {
      const text = corpus.get(site.surah, site.ayah)!, word = tokenize(text, { profile: "kfgqpc" }).words[site.word]!;
      for (const selected of ["izhar", "idgham"] as const) {
        const riwayah = { ...QALUN, [site.parameter]: selected };
        const atWord = (a: { rule: string; range: [number, number] }) => a.range[0] >= word.start && a.range[0] < word.end && (a.rule === "izhar-riwayah" || a.rule === "idgham-mutajanisayn");
        const joined = annotateVerse(site.surah, site.ayah, { corpus, riwayah }).annotations.filter(atWord);
        expect(joined, `${site.parameter}:${selected}`).toContainEqual(expect.objectContaining({ wajh: { selected, options: ["izhar", "idgham"] } }));
        expect(annotateVerse(site.surah, site.ayah, { corpus, riwayah, stopAt: site.word }).annotations.filter(atWord)).toEqual([]);
      }
    }
  });
});
