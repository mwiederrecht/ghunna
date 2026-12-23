import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahPluralVowel } from "../src/riwayat/shubah/plural-vowels.js";

it("recognizes the cited plural and restricts shuyūkh to its cited verse", () => {
  const word = tokenizeKfgqpcUthmani("ٱلۡغِيُوبِ").words[0]!;
  expect(shubahPluralVowel(word, 5, 109)).toEqual({ line: 628, letterIndex: 2, lexical: "ghuyub", readings: ["kasra"], hafs: "damma" });
  const shuyukh = tokenizeKfgqpcUthmani("شِيُوخٗا").words[0]!;
  expect(shubahPluralVowel(shuyukh, 40, 67)?.lexical).toBe("shuyukh");
  expect(shubahPluralVowel(shuyukh, 40, 68)).toBeUndefined();
});
const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("checks the cited plurals throughout both supplied texts", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const foundShubah: string[] = [], foundHafs: string[] = [], rawShubah: string[] = [], rawHafs: string[] = [], mismatches: string[] = [];
  const spelling = /([غعش])[ُِ]يُو([بنخ])/gu;
  const inspect = (text: string, surah: number, ayah: number, expected: "kasra" | "damma", found: string[], raw: string[]) => {
    const ref = `${surah}:${ayah}`;
    for (const match of text.matchAll(spelling)) {
      const lexical = match[1] === "غ" && match[2] === "ب" ? "ghuyub" : match[1] === "ع" && match[2] === "ن" ? "uyun"
        : match[1] === "ش" && match[2] === "خ" && ref === "40:67" ? "shuyukh" : undefined;
      if (lexical) raw.push(`${ref}:${lexical}`);
    }
    const verse = tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    for (const word of verse.words) {
      const reading = shubahPluralVowel(word, surah, ayah);
      if (!reading) continue;
      found.push(`${ref}:${reading.lexical}`);
      if (word.letters[reading.letterIndex]?.vowel !== expected) mismatches.push(`${ref}:${reading.lexical}`);
    }
  };
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    inspect(s.aya_text, s.sura_no, s.aya_no, "kasra", foundShubah, rawShubah);
    inspect(h.aya_text, h.sora, h.aya_no, "damma", foundHafs, rawHafs);
  }
  expect(foundShubah).toContain("5:109:ghuyub");
  expect(foundShubah).toContain("40:67:shuyukh");
  expect(foundShubah).toEqual(rawShubah);
  expect(foundHafs).toEqual(rawHafs);
  expect(foundShubah).toEqual(foundHafs);
  expect(mismatches).toEqual([]);
}, 120_000);
