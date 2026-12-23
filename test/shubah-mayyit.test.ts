import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahAlMayyit } from "../src/riwayat/shubah/mayyit.js";

it("distinguishes the definite form from al-maytah", () => {
  expect(shubahAlMayyit(tokenizeKfgqpcUthmani("ٱلۡمَيۡتِ").words[0]!)).toEqual({
    line: 550, yaIndex: 3, readings: ["sakin"], hafs: "doubled-kasra",
  });
  expect(shubahAlMayyit(tokenizeKfgqpcUthmani("ٱلۡمَيۡتَةُ").words[0]!)).toBeUndefined();
});
const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("checks the definite family across both supplied texts", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const foundShubah: string[] = [], foundHafs: string[] = [], rawShubah: string[] = [], rawHafs: string[] = [], mismatches: string[] = [];
  const spelling = /(?:ٱل[ْۡ]?|لِل[ْۡ]?)مَي[ِّْۡ]+ت[\u064b-\u065f\u0670\u06d6-\u06ed]*(?=[ \u00a0]|$)/gu;
  const inspect = (text: string, ref: string, expected: "sakin" | "doubled", found: string[], raw: string[]) => {
    for (const _match of text.matchAll(spelling)) raw.push(ref);
    const verse = tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    for (const word of verse.words) {
      const reading = shubahAlMayyit(word);
      if (!reading) continue;
      found.push(ref);
      const ya = word.letters[reading.yaIndex]!;
      if (expected === "sakin" ? !ya.sukun || ya.shadda : ya.vowel !== "kasra" || !ya.shadda) mismatches.push(ref);
    }
  };
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!, ref = `${s.sura_no}:${s.aya_no}`;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    inspect(s.aya_text, ref, "sakin", foundShubah, rawShubah);
    inspect(h.aya_text, ref, "doubled", foundHafs, rawHafs);
  }
  expect(foundShubah).toContain("3:27");
  expect(foundShubah).toEqual(rawShubah);
  expect(foundHafs).toEqual(rawHafs);
  expect(foundShubah).toEqual(foundHafs);
  expect(mismatches).toEqual([]);
}, 120_000);
