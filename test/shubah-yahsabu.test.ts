import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahYahsabu } from "../src/riwayat/shubah/lexical-variants.js";

it("recognizes the imperfect but not the perfect of ḥasiba", () => {
  const word = (text: string) => tokenizeKfgqpcUthmani(text).words[0]!;
  expect(shubahYahsabu(word("يَحۡسَبُ"))?.line).toBe(538);
  expect(shubahYahsabu(word("أَيَحۡسَبُ"))?.line).toBe(538);
  expect(shubahYahsabu(word("فَتَحۡسَبَهُمۡ"))?.line).toBe(538);
  expect(shubahYahsabu(word("حَسِبُواْ"))).toBeUndefined();
});
const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((path) => !existsSync(path)))("censuses the imperfect of ḥasiba in both texts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  for (const rows of [s, h]) {
    const found: string[] = [], raw: string[] = [], mistakes: string[] = [];
    for (const row of rows) {
      const ref = `${"sura_no" in row ? row.sura_no : row.sora}:${row.aya_no}`;
      for (const _ of row.aya_text.matchAll(/[يت]َحۡسَب/gu)) raw.push(ref);
      const words = tokenizeKfgqpcUthmani(row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words;
      for (const word of words) {
        const reading = shubahYahsabu(word);
        if (!reading) continue;
        found.push(ref);
        if (word.letters[reading.sinIndex]?.vowel !== "fatha") mistakes.push(ref);
      }
    }
    expect(found).toEqual(raw);
    expect(found.length).toBeGreaterThan(20);
    expect(mistakes).toEqual([]);
  }
}, 120_000);
