import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahAkhadhMerger } from "../src/riwayat/shubah/mergers.js";

const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("checks the akhadhtu merger family in both supplied texts", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const foundShubah: string[] = [], foundHafs: string[] = [], rawShubah: string[] = [], rawHafs: string[] = [], mismatches: string[] = [];
  const spelling = /خَذ[ْۡ]?ت/gu;
  const text = (value: string) => value.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!, ref = `${s.sura_no}:${s.aya_no}`;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    const aText = text(s.aya_text), bText = text(h.aya_text);
    for (const _match of aText.matchAll(spelling)) rawShubah.push(ref);
    for (const _match of bText.matchAll(spelling)) rawHafs.push(ref);
    const a = tokenizeKfgqpcUthmani(aText), b = tokenizeKfgqpcUthmani(bText);
    for (const word of a.words) {
      const reading = shubahAkhadhMerger(word);
      if (!reading) continue;
      foundShubah.push(ref);
      const other = b.words[word.index], hReading = other && shubahAkhadhMerger(other);
      if (a.words.length !== b.words.length || !other || !hReading ||
          !word.letters[reading.thalIndex + 1]?.shadda || !other.letters[hReading.thalIndex]?.sukun ||
          other.letters[hReading.thalIndex + 1]?.shadda) mismatches.push(ref);
    }
    for (const word of b.words) if (shubahAkhadhMerger(word)) foundHafs.push(ref);
  }
  expect(foundShubah).toContain("2:51");
  expect(foundShubah).toEqual(rawShubah);
  expect(foundHafs).toEqual(rawHafs);
  expect(foundShubah).toEqual(foundHafs);
  expect(mismatches).toEqual([]);
}, 120_000);
