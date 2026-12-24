import { describe, expect, it } from "vitest";
import { haKinaya, type HaKinayaInput } from "../src/riwayat/abu-amr/ha-kinaya.js";
const input = (changes: Partial<HaKinayaInput> = {}): HaKinayaInput => ({
  transmitter: "duri", lexicalCase: "ordinary", connected: true,
  previous: "moving", following: "moving", vowel: "u", ...changes,
});
describe("Abu Amr: ha al-kinaya", () => {
  it("distinguishes both adjacent sounds, stop and missing context", () => {
    expect(haKinaya(input())).toMatchObject({ readings: [{ vowel: "u", sila: 2 }] });
    expect(haKinaya(input({ previous: "sakin" }))).toMatchObject({ readings: [{ vowel: "u", sila: 0 }] });
    expect(haKinaya(input({ following: "sakin", previous: "unknown" }))).toMatchObject({ readings: [{ vowel: "u", sila: 0 }] });
    expect(haKinaya(input({ connected: false, following: "unknown" }))).toMatchObject({ readings: [{ vowel: "sukun", sila: 0 }] });
    expect(haKinaya(input({ following: "unknown" })).kind).toBe("undecided");
    expect(haKinaya(input({ previous: "unknown" })).kind).toBe("undecided");
  });
  it("preserves the two Duri readings of yardahu and Susi's single reading", () => {
    expect(haKinaya(input({ lexicalCase: "yardahu" }))).toMatchObject({ readings: [{ vowel: "sukun", sila: 0 }, { vowel: "u", sila: 2 }], lines: [164, 165] });
    expect(haKinaya(input({ lexicalCase: "yardahu", transmitter: "susi" }))).toMatchObject({ readings: [{ vowel: "sukun", sila: 0 }] });
    expect(haKinaya(input({ lexicalCase: "yardahu", connected: false }))).toMatchObject({ readings: [{ vowel: "sukun", sila: 0 }] });
  });
  it("handles the named word exceptions independently of the general pattern", () => {
    expect(haKinaya(input({ lexicalCase: "yuddihi" }))).toMatchObject({ readings: [{ vowel: "sukun", sila: 0 }] });
    expect(haKinaya(input({ lexicalCase: "yatihi", transmitter: "susi" }))).toMatchObject({ readings: [{ vowel: "sukun", sila: 0 }] });
    expect(haKinaya(input({ lexicalCase: "yatihi", transmitter: "duri" }))).toMatchObject({ readings: [{ vowel: "i", sila: 2 }] });
    expect(haKinaya(input({ lexicalCase: "arjih" }))).toMatchObject({ readings: [{ vowel: "u", sila: 0 }], lines: [166, 167] });
  });
});
