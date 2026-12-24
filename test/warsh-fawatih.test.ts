import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("Warsh opening-letter names", () => {
  it("distinguishes full inclination at Ṭā-Hā and partial inclination in the other opening names", () => {
    const opts = { riwayah: WARSH_AZRAQ };
    for (const text of ["طَه۪ مَآ", "طَه مَآ"]) {
      expect(annotate(text, { ...opts, verseRef: { surah: 20, ayah: 1 } }).some((a) => a.rule === "imala-kubra" && a.citation.lines.includes(739))).toBe(true);
    }
    for (const [s, text] of [[10, "أَلَٓر۪ تِلْكَ"], [19, "كَٓه۪ي۪عَٓصَٓ ذِكْرُ"], [40, "ح۪مٓ تَنزِيلٞ"]] as const) {
      expect(annotate(text, { ...opts, verseRef: { surah: s, ayah: 1 } }).some((a) => a.rule === "taqlil" && a.citation.lines.includes(741))).toBe(true);
    }
    expect(annotate("طَه۪ مَآ", opts).some((a) => a.rule === "imala-kubra")).toBe(false); // no verse reference
    for (const mode of ["continue", "stop", "both"] as const) {
      expect(annotate("طَه۪ مَآ", { ...opts, mode, verseRef: { surah: 20, ayah: 1 } }).some((a) => a.rule === "imala-kubra")).toBe(true);
    }
  });
  it("derives the six-count names and their assimilation", () => {
    const anns = annotate("أَلَٓمِّٓۖ ذَٰلِكَ", { riwayah: WARSH_AZRAQ, verseRef: { surah: 2, ayah: 1 } });
    expect(anns.some((a) => a.rule === "madd-lazim-harfi-muthaqqal" && a.counts === 6)).toBe(true);
    expect(anns.some((a) => a.rule === "madd-lazim-harfi-mukhaffaf" && a.counts === 6)).toBe(true);
  });
  it("offers both lengths of ʿayn independently of the maddah", () => {
    const text = "كَٓه۪ي۪عَٓصَٓۖ ذِكْرُ";
    const opts = { riwayah: { ...WARSH_AZRAQ, fawatihAyn: 4 as const }, verseRef: { surah: 19, ayah: 1 } };
    const a = annotate(text, opts).find((x) => x.wajh?.options.includes("4 ḥarakāt"))!;
    expect(a.counts).toBe(4);
    expect(a.wajh!.options).toEqual(["6 ḥarakāt", "4 ḥarakāt"]);
    const unmarked = text.replace(/[۪ٓ]/gu, "");
    expect(annotate(unmarked, opts).filter((x) => x.citation.lines.includes(177)).map((x) => [x.rule, x.counts]))
      .toEqual(annotate(text, opts).filter((x) => x.citation.lines.includes(177)).map((x) => [x.rule, x.counts]));
  });
  it("distinguishes a stop before wāw in nūn wa-l-qalam", () => {
    const text = "نُّٓۖ وَالْقَلَمِ";
    const opts = { riwayah: WARSH_AZRAQ, verseRef: { surah: 68, ayah: 1 } };
    expect(annotate(text, opts).some((x) => x.rule === "madd-lazim-harfi-muthaqqal")).toBe(true);
    expect(annotate(text, { ...opts, stopAt: 0 }).some((x) => x.rule === "madd-lazim-harfi-mukhaffaf")).toBe(true);
  });
  it("does not infer opening letters from similar words without a matching reference", () => {
    expect(annotate("أَلَٓمِّٓ", { riwayah: WARSH_AZRAQ }).some((x) => x.citation.lines.includes(177))).toBe(false);
    expect(annotate("أَلَٓمِّٓ", { riwayah: WARSH_AZRAQ, verseRef: { surah: 4, ayah: 1 } }).some((x) => x.citation.lines.includes(177))).toBe(false);
  });
});
