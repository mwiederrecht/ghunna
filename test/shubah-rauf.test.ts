import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { shubahRauf } from "../src/riwayat/shubah/rauf.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";

it("recognizes raʾūf without misclassifying raʾfah", () => {
  expect(shubahRauf(tokenizeKfgqpcUthmani("رَؤُفٞ").words[0]!)).toEqual({
    line: 487, hamzaIndex: 1, writtenLongWaw: false, readings: ["short"], hafs: "long",
  });
  expect(shubahRauf(tokenizeKfgqpcUthmani("رَأۡفَةٞ").words[0]!)).toBeUndefined();
});
const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("checks every raʾūf against both supplied texts", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const foundShubah: string[] = [], foundHafs: string[] = [], rawShubah: string[] = [], rawHafs: string[] = [], mismatches: string[] = [];
  const spelling = /رَ[ءؤ]ُو?ف/gu;
  const inspect = (text: string, ref: string, expectedWaw: boolean, found: string[], raw: string[]) => {
    for (const _match of text.matchAll(spelling)) raw.push(ref);
    const verse = tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    for (const word of verse.words) {
      const reading = shubahRauf(word);
      if (!reading) continue;
      found.push(ref);
      if (reading.writtenLongWaw !== expectedWaw) mismatches.push(ref);
    }
  };
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!, ref = `${s.sura_no}:${s.aya_no}`;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    inspect(s.aya_text, ref, false, foundShubah, rawShubah);
    inspect(h.aya_text, ref, true, foundHafs, rawHafs);
  }
  expect(foundShubah).toContain("2:143");
  expect(foundShubah).toEqual(rawShubah);
  expect(foundHafs).toEqual(rawHafs);
  expect(foundShubah).toEqual(foundHafs);
  expect(mismatches).toEqual([]);
}, 120_000);
