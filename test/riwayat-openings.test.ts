import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared opening-letter names", () => {
  it("classifies heavy and light six-count letter names", () => {
    const result = annotateShared(tokenize("الٓمٓ"));
    expect(result).toContainEqual(expect.objectContaining({ rule: "madd-lazim-harfi-muthaqqal", counts: 6 }));
    expect(result).toContainEqual(expect.objectContaining({ rule: "madd-lazim-harfi-mukhaffaf", counts: 6 }));
    expect(annotateShared(tokenize("صٓ"))).toContainEqual(expect.objectContaining({ rule: "madd-lazim-harfi-mukhaffaf", counts: 6 }));
  });
  it("emits the nūn-to-mīm merger between letter names", () => {
    expect(annotateShared(tokenize("طسٓمٓ"))).toContainEqual(expect.objectContaining({ rule: "idgham-bighunnah" }));
    expect(annotateShared(tokenize("كهيعٓصٓ"))).toContainEqual(expect.objectContaining({ rule: "ikhfa-haqiqi" }));
    expect(annotateShared(tokenize("طسٓ تِلْكَ"))).toContainEqual(expect.objectContaining({ rule: "ikhfa-haqiqi" }));
    expect(annotateShared(tokenize("طسٓ تِلْكَ"), { stopAt: 0 }).some((a) => a.rule === "ikhfa-haqiqi")).toBe(false);
  });
  it("uses two counts for the two-letter names, including at a stop", () => {
    for (const mode of ["continue", "stop"] as const) {
      const result = annotateShared(tokenize("طه"), { mode });
      expect(result.filter((a) => a.rule === "madd-tabii" && a.counts === 2)).toHaveLength(2);
    }
    expect(annotateShared(tokenize("تَابَ")).some((a) => a.rule.startsWith("madd-lazim-harfi"))).toBe(false);
  });
});
