import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahBuyut } from "../src/riwayat/shubah/buyut.js";

it("recognizes the cited plural with a prefix and suffix", () => {
  const word = tokenizeKfgqpcUthmani("بِيُوتِكُمۡ").words[0]!;
  expect(shubahBuyut(word)).toEqual({ line: 503, baIndex: 0, readings: ["kasra"], hafs: "damma" });
  expect(shubahBuyut(tokenizeKfgqpcUthmani("بَيۡتٞ").words[0]!)).toBeUndefined();
});
const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("checks the cited plural across both supplied texts", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const foundShubah: string[] = [], foundHafs: string[] = [], rawShubah: string[] = [], rawHafs: string[] = [], mismatches: string[] = [];
  const spelling = /ب[ُِ]يُوت/gu;
  const inspect = (text: string, ref: string, expected: "kasra" | "damma", found: string[], raw: string[]) => {
    for (const _match of text.matchAll(spelling)) raw.push(ref);
    const verse = tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    for (const word of verse.words) {
      const reading = shubahBuyut(word);
      if (!reading) continue;
      found.push(ref);
      if (word.letters[reading.baIndex]?.vowel !== expected) mismatches.push(ref);
    }
  };
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!, ref = `${s.sura_no}:${s.aya_no}`;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    inspect(s.aya_text, ref, "kasra", foundShubah, rawShubah);
    inspect(h.aya_text, ref, "damma", foundHafs, rawHafs);
  }
  expect(foundShubah).toContain("2:189");
  expect(foundShubah).toEqual(rawShubah);
  expect(foundHafs).toEqual(rawHafs);
  expect(foundShubah).toEqual(foundHafs);
  expect(mismatches).toEqual([]);
}, 120_000);
