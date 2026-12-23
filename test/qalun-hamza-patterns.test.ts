import { describe, expect, it } from "vitest";
import { qalunCrossHamzaPattern } from "../src/riwayat/qalun/hamza-patterns.js";

describe("Qālūn's general two-word qaṭʿ hamzah patterns", () => {
  const connected = { stopped: false, secondStartsFresh: false, exceptional: false };
  it("provides the cited general treatments for three different vowel pairs", () => {
    expect(qalunCrossHamzaPattern("kasra", "kasra", connected)?.readings[0]?.first).toBe("softened-to-ya");
    expect(qalunCrossHamzaPattern("fatha", "damma", connected)?.readings[0]?.second).toBe("softened-to-waw");
    expect(qalunCrossHamzaPattern("kasra", "fatha", connected)?.readings[0]?.second).toBe("replaced-by-ya");
  });
  it("keeps the two cited alternatives for disputed analyses and actual options", () => {
    expect(qalunCrossHamzaPattern("fatha", "fatha", connected)?.readings.map((r) => r.name)).toEqual(["omit-first", "omit-second"]);
    expect(qalunCrossHamzaPattern("fatha", "fatha", connected)?.readings.map((r) => r.precedingMaddCounts)).toEqual([[2, 4], [4]]);
    expect(qalunCrossHamzaPattern("damma", "kasra", connected)?.readings.map((r) => r.name)).toEqual(["soften-second", "replace-second"]);
  });
  it("does not supply a treatment at a stop, a fresh start, an exception or a near miss", () => {
    expect(qalunCrossHamzaPattern("kasra", "kasra", { ...connected, stopped: true })).toBeUndefined();
    expect(qalunCrossHamzaPattern("kasra", "kasra", { ...connected, secondStartsFresh: true })).toBeUndefined();
    expect(qalunCrossHamzaPattern("kasra", "kasra", { ...connected, exceptional: true })).toBeUndefined();
    expect(qalunCrossHamzaPattern("kasra", "damma", connected)).toBeUndefined();
  });
});
