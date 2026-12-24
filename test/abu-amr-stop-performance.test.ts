import { describe, expect, it } from "vitest";
import { stopMaddBeforeFinal, stopPerformance } from "../src/riwayat/abu-amr/stop-performance.js";
describe("Abu Amr: stop performance", () => {
  it("pairs the stop-length choices with sukun, ishmam, and rawm", () => {
    const damma = stopMaddBeforeFinal({ case: "ordinary", vowel: "u", connectedLength: 2 });
    expect(damma.combinations).toEqual([
      { performance: "sukun", length: 6 }, { performance: "sukun", length: 4 }, { performance: "sukun", length: 2 },
      { performance: "ishmam", length: 6 }, { performance: "ishmam", length: 4 }, { performance: "ishmam", length: 2 },
      { performance: "rawm", length: 2 },
    ]);
    expect(stopMaddBeforeFinal({ case: "ordinary", vowel: "i", connectedLength: 2 }).combinations).toEqual([
      { performance: "sukun", length: 6 }, { performance: "sukun", length: 4 }, { performance: "sukun", length: 2 },
      { performance: "rawm", length: 2 },
    ]);
    expect(stopMaddBeforeFinal({ case: "ordinary", vowel: "a", connectedLength: 2 }).combinations).toHaveLength(3);
    expect(stopMaddBeforeFinal({ case: "ordinary", vowel: "i", connectedLength: 4 }).combinations).toEqual([
      { performance: "sukun", length: 6 }, { performance: "sukun", length: 4 }, { performance: "rawm", length: 4 },
    ]);
    expect(stopMaddBeforeFinal({ case: "pronoun-ha-restricted", vowel: "u", connectedLength: 2 }).disagreement).toBeDefined();
  });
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
