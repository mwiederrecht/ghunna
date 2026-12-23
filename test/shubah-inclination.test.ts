import { describe, expect, it } from "vitest";
import { shubahAdraStem, shubahInclination, shubahRaaStem } from "../src/riwayat/shubah/inclination.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";

describe("Shuʿbah source-specific inclination decisions", () => {
  it("distinguishes continuation before a sākin from stopping on raʾā", () => {
    expect(shubahInclination("raa", { stop: false, nextIsSakin: true })).toEqual({
      line: 648, alif: "elided", ra: "inclined", hamza: ["open"], disputedHamza: ["inclined"],
    });
    expect(shubahInclination("raa", { stop: true, nextIsSakin: true })).toEqual({
      line: 646, alif: "inclined", ra: "inclined", hamza: ["inclined"],
    });
  });
  it("restricts suwā and sudā to a stop and retains hār's inclination at a stop", () => {
    expect(shubahInclination("suwa", { stop: false, nextIsSakin: false })).toBeUndefined();
    expect(shubahInclination("suwa", { stop: true, nextIsSakin: false })?.alif).toBe("inclined");
    expect(shubahInclination("har", { stop: true, nextIsSakin: false })?.alif).toBe("inclined");
  });
  it("keeps medial alifs and separately cites the surah openings", () => {
    expect(shubahInclination("ran", { stop: false, nextIsSakin: true })).toEqual({ line: 320, alif: "inclined", ra: "inclined" });
    expect(shubahInclination("opening-ha-hamim", { stop: false, nextIsSakin: true })).toEqual({ line: 740, alif: "inclined" });
  });
  it("includes the hamzah with the inclined alif of naʾā in al-Isrāʾ", () => {
    expect(shubahInclination("isra-naa", { stop: false, nextIsSakin: false })).toEqual({
      line: 312, alif: "inclined", hamza: ["inclined"],
    });
  });
  it("identifies raʾā from the letters rather than the inclination dots", () => {
    const marked = tokenizeKfgqpcUthmani("رٜءٜا").words[0]!;
    const unmarked = tokenizeKfgqpcUthmani("رَءَا").words[0]!;
    expect(shubahRaaStem(marked)).toEqual({ line: 646, raIndex: 0, hamzaIndex: 1, alifIndex: 2 });
    expect(shubahRaaStem(unmarked)).toEqual(shubahRaaStem(marked));
    expect(shubahRaaStem(tokenizeKfgqpcUthmani("رَأَيۡتَ").words[0]!)).toBeUndefined();
    expect(shubahRaaStem(tokenizeKfgqpcUthmani("رَأَتۡ").words[0]!)).toBeUndefined();
    expect(shubahRaaStem(tokenizeKfgqpcUthmani("ٱلۡقُرۡءَانِ").words[0]!)).toBeUndefined();
    expect(shubahRaaStem(tokenizeKfgqpcUthmani("رِئَآءَ").words[0]!)).toBeUndefined();
  });
  it("identifies adra from its written letters and rejects the imperfect", () => {
    const word = tokenizeKfgqpcUthmani("أَدۡرٜىٰكَ").words[0]!;
    expect(shubahAdraStem(word)).toEqual({ line: 740, raIndex: 2, alifIndex: 4 });
    expect(shubahAdraStem(tokenizeKfgqpcUthmani("يُدۡرِيكَ").words[0]!)).toBeUndefined();
  });
});
