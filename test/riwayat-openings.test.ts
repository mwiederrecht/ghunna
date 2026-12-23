import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { openingRules } from "../src/riwayat/common/opening-rules.js";
import { HAFS_MERGER_PAIRS } from "../src/riwayat/common/mergers.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";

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
  it("takes the opening nūn treatment from each recitation", () => {
    const params = { ...HAFS_SHATIBIYYAH, noonYasin: "idgham" as const, noonQalam: "izhar" as const };
    const read = (text: string, surah: number, stop = false) => {
      const verse = tokenize(text);
      return { ...resolveReading(text, readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue"))), verseRef: { surah, ayah: 1 } };
    };
    const yasin = read("يٓسٓ وَٱلْقُرْءَانِ", 36), noon = read("نٓ وَٱلْقَلَمِ", 68);
    expect(openingRules(yasin, params)).toContainEqual(expect.objectContaining({ rule: "idgham-bighunnah", citation: { text: "shatibiyyah", lines: [281] } }));
    expect(withMergerPartners(yasin, HAFS_MERGER_PAIRS, params).mergers).toContainEqual(expect.objectContaining({ rule: "idgham-bighunnah" }));
    expect(openingRules(noon, params)).toContainEqual(expect.objectContaining({ rule: "izhar-mutlaq" }));
    expect(openingRules(read("يٓسٓ وَٱلْقُرْءَانِ", 36, true), params).some((a) => a.rule === "idgham-bighunnah")).toBe(false);
    expect(openingRules(read("يٓسٓ تِلْكَ", 36), params).some((a) => a.rule === "idgham-bighunnah")).toBe(false);
  });
});
