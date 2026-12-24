import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";

describe("shared basic rāʾ", () => {
  it("derives weight from an explicit vowel", () => {
    for (const [text, rule] of [["رَ", "ra-tafkhim"], ["رُ", "ra-tafkhim"], ["رِ", "ra-tarqiq"]] as const)
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toMatchObject(annotate(text).filter((a) => a.rule === rule).map(({ range, citation }) => ({ range, citation })));
  });
  it("uses the preceding vowel and the following heavy consonant for sākin rāʾ", () => {
    for (const [text, rule] of [["فِرْعَوْنَ", "ra-tarqiq"], ["قِرْطَاسٍ", "ra-tafkhim"], ["مَرْيَمَ", "ra-tafkhim"]] as const)
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toMatchObject(annotate(text).filter((a) => a.rule === rule).map(({ range, citation }) => ({ range, citation })));
  });
  it("changes the ruling at a stop and recognizes the inclined lexical vowel", () => {
    expect(annotateShared(tokenize("خَبِيرُ"), { mode: "stop" }).some((a) => a.rule === "ra-tarqiq")).toBe(true);
    expect(annotateShared(tokenize("مَجْر۪ىٰهَا")).some((a) => a.rule === "ra-tarqiq")).toBe(true);
    expect(annotateShared(tokenize("دَ")).some((a) => a.rule === "ra-tafkhim" || a.rule === "ra-tarqiq")).toBe(false);
  });
  it("looks through a sākin hamzah to the preceding vowel at a stop", () => {
    for (const text of ["بِئْرٍ", "وَبِئْرٍ", "بِئْرِ"])
      expect(annotateShared(tokenize(text), { mode: "stop" })).toContainEqual(expect.objectContaining({ rule: "ra-tarqiq" }));
    expect(annotateShared(tokenize("بَئْرٍ"), { mode: "stop" })).toContainEqual(expect.objectContaining({ rule: "ra-tafkhim" }));
  });
  it("names both weights of firq in connection and at a stop", () => {
    for (const mode of ["continue", "stop"] as const) {
      expect(annotateShared(tokenize("فِرْقٍ"), { mode })).toContainEqual(expect.objectContaining({ rule: "ra-tarqiq",
        wajh: { selected: "tarqiq", options: ["tarqiq", "tafkhim"] } }));
      expect(annotateShared(tokenize("فِرْقٍ"), { mode, riwayah: { ...HAFS_SHATIBIYYAH, raFirq: "tafkhim" } }))
        .toContainEqual(expect.objectContaining({ rule: "ra-tafkhim", wajh: { selected: "tafkhim", options: ["tarqiq", "tafkhim"] } }));
    }
    expect(annotateShared(tokenize("قِرْطَاسٍ")).some((a) => a.wajh?.options.includes("tarqiq"))).toBe(false);
  });
});
