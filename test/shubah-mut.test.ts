import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahMut } from "../src/riwayat/shubah/mut.js";

it("recognizes the cited verb forms without treating matā as one of them", () => {
  expect(shubahMut(tokenizeKfgqpcUthmani("مُتُّمۡ").words[0]!, 3)).toEqual({
    line: 574, mimIndex: 0, readings: ["damma"], hafs: "damma",
  });
  expect(shubahMut(tokenizeKfgqpcUthmani("مُتۡنَا").words[0]!, 37)?.hafs).toBe("kasra");
  expect(shubahMut(tokenizeKfgqpcUthmani("مَتَىٰ").words[0]!, 3)).toBeUndefined();
  expect(shubahMut(tokenizeKfgqpcUthmani("مُتِمُّ").words[0]!, 61)).toBeUndefined();
});
const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("checks the past-tense forms across both supplied texts", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const foundShubah: string[] = [], foundHafs: string[] = [], rawShubah: string[] = [], rawHafs: string[] = [], mismatches: string[] = [];
  const spelling = /مّ?[ُِ](?:تّ[َُِ]?(?:م[ْۡ]?)?|ت[ْۡ]نَا)[\u064b-\u065f\u0670\u06d6-\u06ed]*(?=[ \u00a0]|$)/gu;
  const inspect = (text: string, surah: number, ayah: number, shubahReading: boolean, found: string[], raw: string[]) => {
    const ref = `${surah}:${ayah}`;
    for (const _match of text.matchAll(spelling)) raw.push(ref);
    const verse = tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    for (const word of verse.words) {
      const reading = shubahMut(word, surah);
      if (!reading) continue;
      found.push(ref);
      if (word.letters[reading.mimIndex]?.vowel !== (shubahReading ? "damma" : reading.hafs)) mismatches.push(ref);
    }
  };
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    inspect(s.aya_text, s.sura_no, s.aya_no, true, foundShubah, rawShubah);
    inspect(h.aya_text, h.sora, h.aya_no, false, foundHafs, rawHafs);
  }
  expect(foundShubah).toContain("3:157");
  expect(foundShubah).toContain("19:66");
  expect(foundShubah).toEqual(rawShubah);
  expect(foundHafs).toEqual(rawHafs);
  expect(foundShubah).toEqual(foundHafs);
  expect(mismatches).toEqual([]);
}, 120_000);
