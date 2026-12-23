import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { ALEF_HAMZA_ABOVE, BEH, HAMZA, SMALL_YEH, YEH } from "../src/chars.js";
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
  it("accepts a terminal verse-number suffix while preserving source offsets", () => {
    const text = "بَ ١٢٣";
    const withNumber = tokenizeKfgqpcUthmani(text);
    const withoutNumber = tokenizeKfgqpcUthmani("بَ");
    expect(withNumber.words).toEqual(withoutNumber.words);
    expect(withNumber.text).toBe(text);
    expect(() => tokenizeKfgqpcUthmani("بَ ١ بَ")).toThrow();
  });
  it("recognizes the dagger-alif hamzah seat in the spelling of 2:72", () => {
    const word = tokenizeKfgqpcUthmani("فَٱدَّٰرَٰءۡتُمۡ").words[0]!;
    expect(word.letters[5]).toMatchObject({ base: HAMZA, start: 9, end: 12, sukun: true });
    expect(word.letters).toHaveLength(8);
  });
  it("distinguishes vocalized small high yāʾ from a long small yāʾ", () => {
    const alive = tokenizeKfgqpcUthmani("حَـِۧيَ").words[0]!.letters;
    expect(alive[1]).toMatchObject({ base: YEH, vowel: "kasra", start: 2, end: 5 });
    expect(alive[2]?.base).toBe(YEH);
    expect(tokenizeKfgqpcUthmani("وَلِـِّۧيَ").words[0]!.letters[2]).toMatchObject({ base: YEH, shadda: true, vowel: "kasra" });
    expect(tokenizeKfgqpcUthmani("إِبۡرَٰهِـۧمَ").words[0]!.letters.some((l) => l.base === SMALL_YEH)).toBe(true);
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
        const raw = tokenizeKfgqpcUthmani(row.aya_text);
        expect(raw.words).toEqual(parsed.words);
        expect(raw.signs).toEqual(parsed.signs);
        expect(raw.text).toBe(row.aya_text);
        for (const word of parsed.words) for (const letter of word.letters) {
          if (letter.start < word.start || letter.end > word.end || letter.end <= letter.start) invalidRanges++;
        }
      }
      expect(invalidRanges).toBe(0);
    }, 120_000);
  }
  it.skipIf(corpora.some(([path]) => !existsSync(`vendor/riwayat/kfgqpc/${path}`)))("keeps rule-readable token identity independent of outcome marks across all six files", () => {
    const hints = new Set([0x0653, 0x065c, 0x06dc, 0x06df, 0x06e0, 0x06e2, 0x06e4, 0x06ea, 0x06ec, 0x06ed]);
    const signature = (text: string) => tokenizeKfgqpcUthmani(text).words.map((word) => word.letters.map(
      (l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent, l.ortho]));
    const mismatches: string[] = [];
    for (const [path] of corpora) {
      const filename = `vendor/riwayat/kfgqpc/${path}`;
      const rows: Array<{ aya_text: string; aya_no: number; sura_no?: number; sora?: number }> =
        JSON.parse(readFileSync(filename, "utf8"));
      for (const row of rows) {
        const text = row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
        const stripped = [...text].filter((ch) => !hints.has(ch.codePointAt(0)!)).join("");
        if (JSON.stringify(signature(text)) !== JSON.stringify(signature(stripped))) {
          mismatches.push(`${path}:${row.sura_no ?? row.sora}:${row.aya_no}`);
        }
      }
    }
    expect(mismatches).toEqual([]);
  }, 120_000);
});
