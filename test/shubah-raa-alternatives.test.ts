import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { QAF, REH, SAD, TAH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_RAA_ALTERNATIVES, shubahRaaAlternative } from "../src/riwayat/shubah/usul.js";

const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(path))("identifies the cited rāʾ alternatives and restricts the stop-only cases", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const verses = new Map(rows.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const word = (s: number, a: number, index: number) => tokenizeKfgqpcUthmani(verses.get(`${s}:${a}`)!).words[index]!;
  const firq = word(26, 63, 10), qitr = word(34, 12, 9);
  expect(firq.letters.some((l) => l.base === REH && l.sukun)).toBe(true);
  expect(firq.letters.some((l) => l.base === QAF && l.tanwin === "kasr")).toBe(true);
  expect(qitr.letters.some((l) => l.base === TAH && l.sukun)).toBe(true);
  expect(qitr.letters.some((l) => l.base === REH && l.vowel === "kasra")).toBe(true);
  for (const site of SHUBAH_RAA_ALTERNATIVES.misrAtStop.locations) {
    const letters = word(site.surah, site.ayah, site.wordIndex).letters;
    expect(letters.some((l) => l.base === SAD && l.sukun)).toBe(true);
    expect(letters.some((l) => l.base === REH && l.vowel === "fatha")).toBe(true);
    expect(shubahRaaAlternative(site.surah, site.ayah, site.wordIndex, false)).toBeUndefined();
    expect(shubahRaaAlternative(site.surah, site.ayah, site.wordIndex, true)?.readings).toEqual(["heavy", "light"]);
  }
  expect(shubahRaaAlternative(26, 63, 10, false)?.readings).toEqual(["heavy", "light"]);
  expect(shubahRaaAlternative(34, 12, 9, true)?.readings).toEqual(["light", "heavy"]);
  expect(shubahRaaAlternative(34, 12, 9, false)).toBeUndefined();
  expect(shubahRaaAlternative(2, 61, 29, true)).toBeUndefined();
});
