import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { HAMZA, WAW, WAW_HAMZA } from "../src/chars.js";
import { shubahHuzuwan } from "../src/riwayat/shubah/huzuwan.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";

it("recognizes the two cited lexical forms and excludes a different vocalization", () => {
  expect(shubahHuzuwan(tokenizeKfgqpcUthmani("هُزُؤٗا").words[0]!)).toEqual({
    line: 461, carrierIndex: 2, lexical: "huzuwan", readings: ["hamza"], hafs: "waw",
  });
  expect(shubahHuzuwan(tokenizeKfgqpcUthmani("كُفُؤًا").words[0]!)?.lexical).toBe("kufuwan");
  expect(shubahHuzuwan(tokenizeKfgqpcUthmani("هَزُؤٗا").words[0]!)).toBeUndefined();
  expect(shubahHuzuwan(tokenizeKfgqpcUthmani("كُفُّوٓاْ").words[0]!)).toBeUndefined();
  expect(shubahHuzuwan(tokenizeKfgqpcUthmani("يَعۡكُفُونَ").words[0]!)).toBeUndefined();
});
const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
const shubahPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(hafsPath) || !existsSync(shubahPath))("checks the cited hamzah and wāw readings across both texts", () => {
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(shubahPath, "utf8"));
  const foundShubah: string[] = [], foundHafs: string[] = [], rawShubah: string[] = [], rawHafs: string[] = [], mismatches: string[] = [];
  const spelling = /(?:هُزُ|كُفُ)[ءؤو][\u064b-\u065f\u0670\u06d6-\u06ed]*ا?[\u064b-\u065f\u0670\u06d6-\u06ed]*(?=[ \u00a0]|$)/gu;
  const inspect = (text: string, ref: string, expectedHamza: boolean, found: string[], raw: string[]) => {
    for (const _match of text.matchAll(spelling)) raw.push(ref);
    const verse = tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
    for (const word of verse.words) {
      const reading = shubahHuzuwan(word);
      if (!reading) continue;
      found.push(ref);
      const base = word.letters[reading.carrierIndex]!.base;
      if (expectedHamza ? ![HAMZA, WAW_HAMZA].includes(base) : base !== WAW) mismatches.push(ref);
    }
  };
  expect(hafs).toHaveLength(6236);
  expect(shubah).toHaveLength(6236);
  for (let i = 0; i < shubah.length; i++) {
    const s = shubah[i]!, h = hafs[i]!, ref = `${s.sura_no}:${s.aya_no}`;
    expect([s.sura_no, s.aya_no]).toEqual([h.sora, h.aya_no]);
    inspect(s.aya_text, ref, true, foundShubah, rawShubah);
    inspect(h.aya_text, ref, false, foundHafs, rawHafs);
  }
  expect(foundShubah).toContain("2:67");
  expect(foundShubah).toContain("112:4");
  expect(foundShubah).toEqual(rawShubah);
  expect(foundHafs).toEqual(rawHafs);
  expect(foundShubah).toEqual(foundHafs);
  expect(mismatches).toEqual([]);
}, 120_000);
