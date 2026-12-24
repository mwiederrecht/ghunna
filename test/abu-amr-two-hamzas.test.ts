import { describe, expect, it } from "vitest";
import { interrogativeBeforeArticleWasl, twoHamzasBetweenWords, twoHamzasInWord } from "../src/riwayat/abu-amr/two-hamzas.js";

describe("interrogative hamza before article wasl", () => {
  it("keeps ibdal with six and tashil without a separator as paired options", () => {
    for (const lexicalCase of ["adh-dhakarayn", "alan", "allah", "as-sihr-yunus"] as const)
      expect(interrogativeBeforeArticleWasl({ lexicalCase })).toEqual({ readings: [{ treatment: "ibdal", alifLength: 6 }, { treatment: "tashil", separatorLength: 0 }], lines: [192, 193, 194] });
  });
});

describe("Abu Amr: adjacent hamzas in two words", () => {
  const base = { transmitter: "duri" as const, connected: true, firstVowel: "a" as const, secondVowel: "a" as const, firstHasPrecedingMadd: true, otherMunfasil: 2 as const };
  it("drops the first of two equally vowelled hamzas and coordinates lengths", () => {
    expect(twoHamzasBetweenWords(base)).toMatchObject({ first: "dropped", second: "pronounced", precedingMadd: [2, 4] });
    expect(twoHamzasBetweenWords(base)).toMatchObject({ omissionAnalyses: [{ omitted: "first", lengths: [2, 4] }, { omitted: "second", lengths: [4] }] });
    expect(twoHamzasBetweenWords({ ...base, otherMunfasil: 4 }).kind).toBe("same-vowel");
    expect(twoHamzasBetweenWords({ ...base, otherMunfasil: 4 })).toMatchObject({ precedingMadd: [4] });
    expect(twoHamzasBetweenWords({ ...base, firstHasPrecedingMadd: false })).toMatchObject({ precedingMadd: null });
    expect(() => twoHamzasBetweenWords({ ...base, transmitter: "susi", otherMunfasil: 4 })).toThrow(RangeError);
  });
  it("retains both on a stop and distinguishes the five mixed-vowel combinations", () => {
    expect(twoHamzasBetweenWords({ ...base, connected: false })).toMatchObject({ first: "pronounced", second: "pronounced" });
    expect(twoHamzasBetweenWords({ ...base, secondVowel: "i" })).toMatchObject({ second: ["between-hamza-and-ya"], precedingMadd: [4] });
    expect(twoHamzasBetweenWords({ ...base, secondVowel: "i", firstHasPrecedingMadd: false })).toMatchObject({ precedingMadd: null });
    expect(twoHamzasBetweenWords({ ...base, secondVowel: "u" })).toMatchObject({ second: ["between-hamza-and-waw"] });
    expect(twoHamzasBetweenWords({ ...base, firstVowel: "i" })).toMatchObject({ second: ["ya"] });
    expect(twoHamzasBetweenWords({ ...base, firstVowel: "u" })).toMatchObject({ second: ["waw"] });
    expect(twoHamzasBetweenWords({ ...base, firstVowel: "u", secondVowel: "i" })).toMatchObject({ second: ["between-hamza-and-ya", "waw"] });
  });
});

describe("Abu Amr: two moving hamzas in one word", () => {
  it("inserts the separator except in aimma and preserves both damma choices", () => {
    expect(twoHamzasInWord({ secondVowel: "a", lexicalCase: "ordinary" })).toMatchObject({ second: "tashil", separatorLengths: [2] });
    expect(twoHamzasInWord({ secondVowel: "i", lexicalCase: "ordinary" })).toMatchObject({ separatorLengths: [2] });
    expect(twoHamzasInWord({ secondVowel: "u", lexicalCase: "ordinary" })).toMatchObject({ separatorLengths: [2, 0] });
    expect(twoHamzasInWord({ secondVowel: "i", lexicalCase: "aimma" })).toMatchObject({ separatorLengths: [0], lines: [199] });
  });
  it("does not insert an alif in the three interrogative a-amantum passages (189–194)", () => {
    expect(twoHamzasInWord({ lexicalCase: "a-amantum", secondVowel: "a" })).toMatchObject({
      second: "tashil", separatorLengths: [0], thirdHamza: "replace-with-alif", lines: expect.arrayContaining([189,194]),
    });
  });
  it("keeps aalihatuna's three hamzas and omits the separator", () => {
    expect(twoHamzasInWord({ secondVowel: "a", lexicalCase: "aalihatuna" })).toEqual({
      second: "tashil", separatorLengths: [0], thirdHamza: "replace-with-alif", lines: [194, 225, 1026],
    });
    expect(() => twoHamzasInWord({ secondVowel: "i", lexicalCase: "aalihatuna" })).toThrow(/fatha/u);
  });
});
