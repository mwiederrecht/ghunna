import { describe, expect, it } from "vitest";
import { stopPerformance } from "../src/riwayat/abu-amr/stop-performance.js";
describe("Abu Amr: stop performance", () => {
  it("distinguishes damma, kasra, fatha and underlying sukun", () => {
    expect(stopPerformance({ case: "ordinary", vowel: "u" }).options).toEqual(["sukun", "ishmam", "rawm"]);
    expect(stopPerformance({ case: "ordinary", vowel: "i" }).options).toEqual(["sukun", "rawm"]);
    expect(stopPerformance({ case: "ordinary", vowel: "a" }).options).toEqual(["sukun"]);
    expect(stopPerformance({ case: "ordinary", vowel: "sukun" }).options).toEqual(["sukun"]);
  });
  it("excludes the three indicated classes and marks the pronoun-ha disagreement", () => {
    for (const kind of ["feminine-ta-stopped-as-ha", "plural-mim", "temporary-vowel"] as const)
      expect(stopPerformance({ case: kind, vowel: "u" })).toMatchObject({ options: ["sukun"], lines: [373] });
    expect(stopPerformance({ case: "pronoun-ha-restricted", vowel: "u" })).toMatchObject({ options: ["sukun", "ishmam", "rawm"], lines: [374, 375], disagreement: { sources: ["al-Shatibiyyah 374–375", "al-Wafi on 374–375"] } });
  });
});
