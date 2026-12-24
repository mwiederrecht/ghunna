import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
const text = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
const riwayah = { ...WARSH_AZRAQ, surahBoundary: "basmalah" as const };
describe.skipIf(!corpus)("the basmalah between sūrahs", () => {
  it("annotates each permitted performance and the following sūrah", () => {
    for (const [afterSurah, afterBasmalah] of [["stop", "stop"], ["stop", "join"], ["join", "join"]] as const) {
      const result = annotateVerse(104, 9, { corpus: corpus!, riwayah, basmalah: { text, afterSurah, afterBasmalah } });
      expect(result.basmalah?.text).toBe(text);
      expect(result.basmalah?.annotations.length).toBeGreaterThan(0);
      expect(result.basmalah?.followingVerse.text).toBe(corpus!.get(105, 1));
      const finalWord = result.annotations.filter(a => a.rule === "iqlab");
      expect(finalWord.length > 0).toBe(afterSurah === "join");
      expect(result.basmalah?.annotations.some(a => a.rule === "iqlab" && a.range[0] === 0)).toBe(afterSurah === "join");
    }
  });
  it("offers the three performances at every applicable consecutive boundary", () => {
    for (let surah = 1; surah < 114; surah++) {
      if (surah === 8) continue;
      let ayah = 1;
      while (corpus!.get(surah, ayah + 1)) ayah++;
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      for (const [afterSurah, afterBasmalah] of [["stop", "stop"], ["stop", "join"], ["join", "join"]] as const) {
        const result = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, basmalah: { text, afterSurah, afterBasmalah } });
        expect(result.basmalah?.followingVerse.text, `${surah}`).toBe(corpus!.get(surah + 1, 1));
        expect(result.basmalah?.afterSurah).toBe(afterSurah);
        expect(result.basmalah?.afterBasmalah).toBe(afterBasmalah);
        if (afterSurah === "stop") expect(result.annotations.filter(a => a.rule !== "surah-boundary"), `${surah}`).toEqual(stopped.annotations);
      }
    }
  }, 120000);
  it("rejects attaching the basmalah to the first sūrah while stopping on it, and before Barāʾah", () => {
    expect(() => annotateVerse(104, 9, { corpus: corpus!, riwayah, basmalah: { text, afterSurah: "join", afterBasmalah: "stop" } })).toThrow();
    expect(() => annotateVerse(8, 76, { corpus: corpus!, riwayah, basmalah: { text, afterSurah: "stop", afterBasmalah: "stop" } })).toThrow();
  });
  it("treats hamzat al-waṣl at the next beginning according to the basmalah stop", () => {
    let ayah = 1;
    while (corpus!.get(100, ayah + 1)) ayah++;
    for (const afterBasmalah of ["stop", "join"] as const) {
      const result = annotateVerse(100, ayah, { corpus: corpus!, riwayah, basmalah: { text, afterSurah: "stop", afterBasmalah } });
      const wasl = result.basmalah?.followingVerse.annotations.find(a => a.rule === "hamzat-wasl" && a.range[0] === 0);
      expect(wasl?.derivation.includes("starting")).toBe(afterBasmalah === "stop");
    }
  });
});
