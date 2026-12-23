import { describe, expect, it } from "vitest";
import { reducedVowel, yahiddiReading, yakhassimunReading } from "../src/riwayat/abu-amr/reduced-vowels.js";
describe("Abu Amr: named reduced internal vowels", () => {
  it("retains the hamza in barikum and distinguishes the two transmitters", () => {
    expect(reducedVowel({ lexicalCase: "barikum", transmitter: "susi" })).toMatchObject({ readings: [{ consonant: "hamza", underlyingVowel: "i", performance: "sukun", hamza: "retain" }], lines: [221, 454, 455] });
    expect(reducedVowel({ lexicalCase: "barikum", transmitter: "duri" }).readings.map(r => r.performance)).toEqual(["sukun", "ikhtilas"]);
  });
  it("keeps Duri's two readings in the five named ra forms", () => {
    for (const lexicalCase of ["yamurukum", "yamuruhum", "tamuruhum", "yansurukumu", "yushirukum"] as const) {
      expect(reducedVowel({ lexicalCase, transmitter: "duri" }).readings.map(r => r.performance)).toEqual(["sukun", "ikhtilas"]);
      expect(reducedVowel({ lexicalCase, transmitter: "susi" }).readings).toMatchObject([{ consonant: "ra", underlyingVowel: "u", performance: "sukun" }]);
    }
  });
  it("gives arina and arini their different transmitter readings", () => {
    expect(reducedVowel({ lexicalCase: "arina-arini", transmitter: "duri" })).toMatchObject({ readings: [{ consonant: "ra", underlyingVowel: "i", performance: "ikhtilas", retainedVowel: "about-two-thirds" }], lines: [485, 486] });
    expect(reducedVowel({ lexicalCase: "arina-arini", transmitter: "susi" })).toMatchObject({ readings: [{ consonant: "ra", performance: "sukun" }] });
  });
  it("keeps the reduced fatha in the named Yunus yahiddi", () => {
    expect(yahiddiReading()).toEqual({ duri: "ha-fatha-ikhtilas", susi: "ha-fatha-ikhtilas", hafs: "ha-kasra", dal: "shaddah", lines: [748] });
  });
  it("keeps the reduced fatha and sad-shaddah in Yasin", () => {
    expect(yakhassimunReading()).toEqual({ duri: "kha-fatha-ikhtilas", susi: "kha-fatha-ikhtilas", hafs: "kha-kasra", sad: "shaddah", lines: [988] });
  });
});
