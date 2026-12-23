import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahRaaStem } from "../src/riwayat/shubah/inclination.js";

const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("checks the raʾā stem across both texts using the printed dot only as evidence", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const foundShubah: string[] = [], foundHafs: string[] = [], rawCandidates: string[] = [], withoutDot: string[] = [];
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!, ref = `${s.sura_no}:${s.aya_no}`;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    // The printed dot is used only for this independent evidence census.
    for (const _match of s.aya_text.matchAll(/رّ?ٜ[ءأ]/gu)) rawCandidates.push(ref);
    const parse = (text: string) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    for (const word of parse(s.aya_text).words) {
      const match = shubahRaaStem(word);
      if (!match) continue;
      foundShubah.push(ref);
      if (!word.letters[match.raIndex]!.hints.includes(0x065c)) withoutDot.push(ref);
    }
    for (const word of parse(h.aya_text).words) if (shubahRaaStem(word)) foundHafs.push(ref);
  }
  expect(foundShubah).toContain("6:76");
  expect(foundShubah).toEqual(rawCandidates);
  expect(foundShubah).toEqual(foundHafs);
  expect(withoutDot).toEqual([]);
}, 120_000);
