import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared articulation contrast", () => {
  it("marks adjacent ḍād and ẓāʾ, including across an assimilated article", () => {
    for (const text of ["يَعَضُّ ٱلظَّالِمُ", "أَنقَضَ ظَهْرَكَ", "يَغِيظُ ضِدًّا"]) {
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "bayan-dad-zha")).toBe(true);
      expect(annotateShared(tokenize(text), { stopAt: 0 }).some((a) => a.rule === "bayan-dad-zha")).toBe(false);
    }
    expect(annotateShared(tokenize("ظَلَمَ")).some((a) => a.rule === "bayan-dad-zha")).toBe(false);
  });
});
