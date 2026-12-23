import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;

describe("sūrah boundary context", () => {
  it("lists the three permitted basmalah performances and the prohibited fourth", () => {
    const marker = annotate("عَلِيمٌ", { riwayah: { ...WARSH_AZRAQ, surahBoundary: "basmalah" }, verseRef: { surah: 2, ayah: 285 }, nextSurah: 3 }).find(a => a.rule === "surah-boundary");
    expect(marker?.boundaryWays).toEqual({ allowed: [
      { afterSurah: "stop", afterBasmalah: "stop" },
      { afterSurah: "stop", afterBasmalah: "join" },
      { afterSurah: "join", afterBasmalah: "join" },
    ], forbidden: [{ afterSurah: "join", afterBasmalah: "stop" }] });
    expect(marker?.otherCitations).toContainEqual({ text: "durar", lines: [36, 37, 38, 41, 45] });
  });
  it.skipIf(!corpus)("supplies the preceding sūrah only for an explicitly joined start", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const };
    const first = annotateVerse(3, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
    expect(first.text).toBe(corpus!.get(3, 1));
    const withNaql = annotateVerse(102, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
    const fresh = annotateVerse(102, 1, { corpus: corpus!, riwayah, startFresh: true });
    expect(withNaql.annotations.some(a => a.rule === "naql" && a.range[0] === 0)).toBe(true);
    expect(fresh.annotations.some(a => a.rule === "naql" && a.range[0] === 0)).toBe(false);
    expect(() => annotateVerse(3, 1, { corpus: corpus!, riwayah: WARSH_AZRAQ, previousSurahWasl: true })).toThrow(/wasl/);
    expect(() => annotateVerse(3, 2, { corpus: corpus!, riwayah, previousSurahWasl: true })).toThrow(/first verse/);
    expect(() => annotateVerse(3, 1, { corpus: corpus!, riwayah, previousSurahWasl: true, startFresh: true })).toThrow(/non-fresh/);
  });
});

describe.skipIf(!corpus)("all consecutive boundaries", () => {
  it("preserves the stop form for sakt and exposes a choice marker", () => {
    for (let surah = 1; surah < 114; surah++) {
      let ayah = 1;
      while (corpus!.get(surah, ayah + 1) !== undefined) ayah++;
      const opts = { corpus: corpus!, riwayah: WARSH_AZRAQ };
      const stopped = annotateVerse(surah, ayah, { ...opts, mode: "stop" });
      const paused = annotateVerse(surah, ayah, opts);
      expect(paused.annotations.filter(a => a.rule !== "surah-boundary"), `${surah}`).toEqual(stopped.annotations);
      expect(paused.annotations.find(a => a.rule === "surah-boundary")?.wajh?.selected).toBe("sakt");
      for (const choice of surah === 8 ? ["waqf", "sakt", "wasl"] as const : ["basmalah", "sakt", "wasl"] as const) {
        const riwayah = surah === 8 ? { ...WARSH_AZRAQ, beforeBaraa: choice as "waqf" | "sakt" | "wasl" } :
          { ...WARSH_AZRAQ, surahBoundary: choice as "basmalah" | "sakt" | "wasl" };
        const actual = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
        expect(actual.annotations.find(a => a.rule === "surah-boundary")?.wajh?.selected, `${surah} ${choice}`).toBe(choice);
      }
      const joined = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
      expect(annotateVerse(surah + 1, 1, { corpus: corpus!, riwayah: joined, previousSurahWasl: true }).text).toBe(corpus!.get(surah + 1, 1));
    }
  }, 120000);
  it("names the teachers' special preference only at the four bright beginnings", () => {
    for (const next of [74,75,76,82,83,84,89,90,91,103,104,105]) {
      const marker = annotate("عَلِيمٌ", { riwayah: WARSH_AZRAQ, verseRef: { surah: next - 1, ayah: 1 }, nextSurah: next }).find(a => a.rule === "surah-boundary")!;
      expect(marker.derivation.includes("some teachers preferred"), `${next}`).toBe([75,83,90,104].includes(next));
      expect(marker.otherCitations?.find(c => c.text === "durar")?.lines.includes(39), `${next}`).toBe([75,83,90,104].includes(next));
    }
  });
});

describe.skipIf(!corpus)("opening mīm before the divine name", () => {
  it("lists the two lengths in connected Āl ʿImrān but not at a stop or the opening of al-Baqarah", () => {
    const connected = annotateVerse(3, 1, { corpus: corpus!, riwayah: WARSH_AZRAQ });
    const stopped = annotateVerse(3, 1, { corpus: corpus!, riwayah: WARSH_AZRAQ, stopAt: 0 });
    const other = annotateVerse(2, 1, { corpus: corpus!, riwayah: WARSH_AZRAQ });
    const mim = (xs: typeof connected.annotations) => xs.find(a => a.counts === 6 && a.derivation.includes("final mīm of the opening"));
    expect(mim(connected.annotations)?.wajh?.options).toEqual(["6 ḥarakāt", "2 ḥarakāt"]);
    expect(mim(stopped.annotations)).toBeUndefined();
    expect(mim(other.annotations)).toBeUndefined();
  });
  it("keeps the separate naql reading in al-ʿAnkabūt", () => {
    for (const count of [2, 6] as const) {
      const result = annotateVerse(29, 1, { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, openingMimNaql: count } });
      expect(result.annotations.find(a => a.derivation.includes("before aḥasiba") && a.counts === count)?.wajh?.options).toEqual(["6 ḥarakāt", "2 ḥarakāt"]);
    }
    const stopped = annotateVerse(29, 1, { corpus: corpus!, riwayah: WARSH_AZRAQ, stopAt: 0 });
    expect(stopped.annotations.some(a => a.derivation.includes("before aḥasiba"))).toBe(false);
  });
});
