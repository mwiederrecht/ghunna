import { describe, expect, it } from "vitest";
import { greatIdgham, type GreatIdghamInput } from "../src/riwayat/abu-amr/great-idgham.js";

const input = (overrides: Partial<GreatIdghamInput> = {}): GreatIdghamInput => ({
  transmitter: "susi", boundary: "between-words", connected: true,
  first: "م", second: "م", firstVowel: "u", secondVowel: "a",
  before: "moving", firstHasTanwin: false, firstHasShaddah: false,
  firstIsPersonalTa: false, lexicalCase: "ordinary", ...overrides,
});

describe("Abu Amr: great idgham on underlying sounds", () => {
  it("distinguishes the two transmitters, a stop, and underlying sukun", () => {
    expect(greatIdgham(input())).toMatchObject({ kind: "reading", readings: ["idgham"], lines: [118, 119] });
    expect(greatIdgham(input({ transmitter: "duri" }))).toMatchObject({ kind: "none", lines: [116] });
    expect(greatIdgham(input({ connected: false })).kind).toBe("none");
    expect(greatIdgham(input({ firstVowel: "sukun" })).kind).toBe("none");
  });
  it("respects the preventers and the explicitly cited exceptions", () => {
    for (const overrides of [{ firstHasTanwin: true }, { firstHasShaddah: true }, { firstIsPersonalTa: true }, { lexicalCase: "yahzunka-kufruhu" as const }])
      expect(greatIdgham(input(overrides)).kind).toBe("none");
    expect(greatIdgham(input({ first: "غ", second: "غ", lexicalCase: "deleted-root-letter" }))).toMatchObject({ readings: ["idgham", "izhar"], lines: [123, 124] });
    expect(greatIdgham(input({ first: "ت", second: "ش", firstVowel: "i", firstIsPersonalTa: true, lexicalCase: "jiti-shayan" }))).toMatchObject({ readings: ["idgham", "izhar"] });
  });
  it("covers named junctions through their underlying sound analysis", () => {
    // Āl Lūṭ, huwa wa-, and yā-qawmi mā: the normal rule applies.
    for (const [first, second, before] of [["ل", "ل", "long-vowel"], ["و", "و", "moving"], ["م", "م", "consonant-sukun"]] as const)
      expect(greatIdgham(input({ first, second, before }))).toMatchObject({ readings: ["idgham"] });
    for (const [first, second] of [["غ", "غ"], ["ك", "ك"], ["ل", "ل"]] as const)
      expect(greatIdgham(input({ first, second, lexicalCase: "deleted-root-letter" }))).toMatchObject({ readings: ["idgham", "izhar"] });
    expect(greatIdgham(input({ first: "س", second: "ش", lexicalCase: "ras-shayban" }))).toMatchObject({ readings: ["idgham", "izhar"] });
  });
  it("limits same-word cases and checks the preceding sound for qaf-kaf", () => {
    const same = { boundary: "within-word" as const, first: "ك", second: "ك" };
    expect(greatIdgham(input(same)).kind).toBe("none");
    expect(greatIdgham(input({ ...same, lexicalCase: "manasikakum" })).kind).toBe("reading");
    expect(greatIdgham(input({ ...same, first: "ق", lexicalCase: "qaf-kaf-plural-mim", before: "long-vowel" })).kind).toBe("none");
    expect(greatIdgham(input({ ...same, first: "ق", lexicalCase: "tallaqakunna" }))).toMatchObject({ readings: ["idgham", "izhar"] });
  });
  it("restricts isolated near-letter examples and permits the stated general pairs", () => {
    expect(greatIdgham(input({ first: "ح", second: "ع" })).kind).toBe("none");
    expect(greatIdgham(input({ first: "ح", second: "ع", lexicalCase: "zuhziha-an" }))).toMatchObject({ lines: [139] });
    expect(greatIdgham(input({ first: "د", second: "س", firstVowel: "a", before: "long-vowel" })).kind).toBe("none");
    expect(greatIdgham(input({ first: "د", second: "ت", firstVowel: "a", before: "consonant-sukun" })).kind).toBe("reading");
    expect(greatIdgham(input({ first: "ن", second: "ل", before: "consonant-sukun", lexicalCase: "nahnu-lam" })).kind).toBe("reading");
    expect(greatIdgham(input({ first: "م", second: "ب" }))).toMatchObject({ readings: ["ikhfa"], lines: [152] });
  });
  it("records length and articulation possibilities without printed signs", () => {
    expect(greatIdgham(input({ first: "ل", second: "ل", before: "long-vowel" }))).toMatchObject({ precedingLength: [2, 4, 6], articulation: ["complete", "rawm", "ishmam"] });
    expect(greatIdgham(input({ first: "م", second: "م" }))).toMatchObject({ articulation: ["complete"] });
    expect(greatIdgham(input({ first: "و", second: "و", before: "consonant-sukun", firstVowel: "a" }))).toMatchObject({ articulation: ["ikhtilas", "complete"] });
  });
});
