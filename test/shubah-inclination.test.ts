import { describe, expect, it } from "vitest";
import { shubahInclination } from "../src/riwayat/shubah/inclination.js";

describe("Shuʿbah source-specific inclination decisions", () => {
  it("distinguishes continuation before a sākin from stopping on raʾā", () => {
    expect(shubahInclination("raa", { stop: false, nextIsSakin: true })).toEqual({
      line: 648, alif: "elided", ra: "inclined", hamza: ["open"], disputedHamza: ["inclined"],
    });
    expect(shubahInclination("raa", { stop: true, nextIsSakin: true })).toEqual({
      line: 646, alif: "inclined", ra: "inclined", hamza: ["inclined"],
    });
  });
  it("restricts suwā and sudā to a stop and preserves hār's kasrah at stop", () => {
    expect(shubahInclination("suwa", { stop: false, nextIsSakin: false })).toBeUndefined();
    expect(shubahInclination("suwa", { stop: true, nextIsSakin: false })?.alif).toBe("inclined");
    expect(shubahInclination("har", { stop: true, nextIsSakin: false })?.alif).toBe("inclined");
  });
  it("keeps medial alifs and separately cites the surah openings", () => {
    expect(shubahInclination("ran", { stop: false, nextIsSakin: true })).toEqual({ line: 320, alif: "inclined" });
    expect(shubahInclination("opening-ha-hamim", { stop: false, nextIsSakin: true })).toEqual({ line: 740, alif: "inclined" });
  });
  it("includes the hamzah with the inclined alif of naʾā in al-Isrāʾ", () => {
    expect(shubahInclination("isra-naa", { stop: false, nextIsSakin: false })).toEqual({
      line: 312, alif: "inclined", hamza: ["inclined"],
    });
  });
});
