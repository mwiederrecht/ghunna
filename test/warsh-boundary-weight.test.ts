import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
const text = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
describe.skipIf(!corpus)("weight at consecutive sūrah boundaries", () => {
  it("keeps the connected rāʾ light in al-ṣabr and uses the stopped weight for sakt", () => {
    const joined = annotateVerse(103, 3, { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, surahBoundary: "wasl" } });
    const paused = annotateVerse(103, 3, { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, surahBoundary: "sakt" } });
    expect(joined.annotations.some(a => a.rule === "ra-tarqiq")).toBe(true);
    expect(paused.annotations.some(a => a.rule === "ra-tafkhim")).toBe(true);
    for (const afterSurah of ["stop", "join"] as const) {
      const result = annotateVerse(103, 3, { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, surahBoundary: "basmalah" },
        basmalah: { text, afterSurah, afterBasmalah: "join" } });
      expect(result.annotations.some(a => a.rule === (afterSurah === "stop" ? "ra-tafkhim" : "ra-tarqiq"))).toBe(true);
    }
  });
  it("keeps the divine-name lām light after its prefixed kasrah in both readings", () => {
    for (const surahBoundary of ["wasl", "sakt", "basmalah"] as const) {
      const result = annotateVerse(82, 19, { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, surahBoundary } });
      expect(result.annotations.some(a => a.rule === "lam-jalalah-tarqiq")).toBe(true);
      expect(result.annotations.some(a => a.rule === "lam-jalalah-tafkhim")).toBe(false);
    }
  });
});
