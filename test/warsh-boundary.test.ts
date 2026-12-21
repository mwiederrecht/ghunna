import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("Warsh between sūrahs", () => {
  const opts = { riwayah: WARSH_AZRAQ, verseRef: { surah: 2, ayah: 285 }, nextSurah: 3 };
  it("makes the three transmitted options explicit", () => {
    for (const selected of ["sakt", "wasl", "basmalah"] as const) {
      const a = annotate("عَلِيمٌ", { ...opts, riwayah: { ...WARSH_AZRAQ, surahBoundary: selected } }).find((a) => a.rule === "surah-boundary")!;
      expect(a.wajh).toEqual({ selected, options: ["sakt", "wasl", "basmalah"] });
    }
  });
  it("excludes basmalah before Barāʾah", () => {
    const beforeBaraa = { ...opts, verseRef: { surah: 8, ayah: 75 }, nextSurah: 9 };
    expect(annotate("عَلِيمٌ", beforeBaraa).find((a) => a.rule === "surah-boundary")?.wajh?.options).toEqual(["waqf", "sakt", "wasl"]);
    expect(annotate("عَلِيمٌ", { ...beforeBaraa, riwayah: { ...WARSH_AZRAQ, surahBoundary: "basmalah" } }).find((a) => a.rule === "surah-boundary")?.wajh?.selected).toBe("sakt");
    expect(() => annotate("عَلِيمٌ", { ...beforeBaraa, riwayah: { ...WARSH_AZRAQ, beforeBaraa: "basmalah" as never } })).toThrow(/not permitted/);
  });
  it("omits a boundary choice when stopping", () => {
    expect(annotate("عَلِيمٌ", { ...opts, mode: "stop" }).some((a) => a.rule === "surah-boundary")).toBe(false);
    expect(annotate("عَلِيمٌ", { ...opts, stopAt: 0 }).some((a) => a.rule === "surah-boundary")).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("recognizes three boundaries from a corpus", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    for (const s of [1, 2, 8]) {
      const last = rows.filter((row: { sura_no: number }) => row.sura_no === s).at(-1);
      expect(annotateVerse(s, last.aya_no, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((a) => a.rule === "surah-boundary")).toBe(true);
    }
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("uses the next sūrah for madd only when joining across the boundary", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    for (const [s, a] of [[47, 39], [98, 8]] as const) {
      const opts = { riwayah: { ...WARSH_AZRAQ, surahBoundary: "wasl" as const }, corpus };
      const joined = annotateVerse(s, a, opts);
      expect(joined.annotations.some((x) => x.rule === "madd-munfasil" && x.range[1] === [...joined.text].length - 1)).toBe(true);
      const paused = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus });
      expect(paused.annotations.some((x) => x.rule === "madd-munfasil" && x.range[1] === [...paused.text].length - 1)).toBe(false);
    }
  });
});
