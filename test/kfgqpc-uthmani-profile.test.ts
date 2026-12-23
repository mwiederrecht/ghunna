import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { ALEF_HAMZA_ABOVE, BEH } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { getVerseText } from "../src/verse.js";

const corpora = [
  ["hafs/hafsData_v18.json", 6236], ["shouba/ShoubaData08.json", 6236],
  ["doori/DooriData_v09.json", 6217], ["soosi/SoosiData09.json", 6217],
  ["bazzi/BazziData_v07.json", 6220], ["qumbul/QumbulData_v07.json", 6220],
] as const;

describe("KFGQPC Uthmani profile", () => {
  it("preserves a sukūn, outcome hint, and source offsets", () => {
    const t = tokenizeKfgqpcUthmani("بۡ رٜ");
    expect(t.words[0]!.letters[0]).toMatchObject({ base: BEH, sukun: true, start: 0, end: 2 });
    expect(t.words[1]!.letters[0]!.hints).toContain(0x065c);
  });
  it("does not convert outcome hints into rule-readable vowel or orthography", () => {
    const withHints = tokenizeKfgqpcUthmani("بِۭ رٜ").words;
    const withoutHints = tokenizeKfgqpcUthmani("بِ ر").words;
    const signature = (words: typeof withHints) => words.map((w) => w.letters.map(
      (l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent, l.ortho]));
    expect(signature(withHints)).toEqual(signature(withoutHints));
  });
  it("expands the precomposed maddah alif without losing its source span", () => {
    const t = tokenizeKfgqpcUthmani("آ");
    expect(t.words[0]!.letters[0]!.base).toBe(ALEF_HAMZA_ABOVE);
    expect(t.words[0]!.letters[0]!.vowel).toBe("fatha");
    expect(tokenizeKfgqpcUthmani("ءَآ").words[0]!.letters.map((l) => l.base)).toEqual([0x0621, 0x0627]);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"))(
    "agrees with Tanzil on letters and vowels in the first five verses", () => {
      const rows: Array<{ aya_text: string }> = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", "utf8"));
      const signature = (words: ReturnType<typeof tokenize>["words"]) => words.map((word) =>
        word.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda]));
      for (let ayah = 1; ayah <= 5; ayah++) {
        const text = rows[ayah - 1]!.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
        expect(signature(tokenizeKfgqpcUthmani(text).words)).toEqual(signature(tokenize(getVerseText(1, ayah)).words));
      }
    });
  for (const [path, count] of corpora) {
    const filename = `vendor/riwayat/kfgqpc/${path}`;
    it.skipIf(!existsSync(filename))(`reads all verses in ${path}`, () => {
      const rows: Array<{ aya_text: string }> = JSON.parse(readFileSync(filename, "utf8"));
      expect(rows).toHaveLength(count);
      let invalidRanges = 0;
      for (const row of rows) {
        const text = row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
        const parsed = tokenizeKfgqpcUthmani(text);
        for (const word of parsed.words) for (const letter of word.letters) {
          if (letter.start < word.start || letter.end > word.end || letter.end <= letter.start) invalidRanges++;
        }
      }
      expect(invalidRanges).toBe(0);
    }, 120_000);
  }
});
