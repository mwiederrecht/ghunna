import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahQila } from "../src/riwayat/shubah/lexical-variants.js";

it("distinguishes the passive verb from the noun forms", () => {
  const word = (text: string) => tokenizeKfgqpcUthmani(text).words[0]!;
  expect(shubahQila(word("قِيلَ"))?.line).toBe(447);
  expect(shubahQila(word("قِيلٗا"))).toBeUndefined();
  expect(shubahQila(word("وَقِيلِهِۦ"))).toBeUndefined();
});
const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("checks the source's general qīla reading throughout both texts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  for (const rows of [s, h]) {
    const found: string[] = [], raw: string[] = [], mistakes: string[] = [];
    for (const row of rows) {
      const ref = `${"sura_no" in row ? row.sura_no : row.sora}:${row.aya_no}`;
      for (const _ of row.aya_text.matchAll(/قِيلَ/gu)) raw.push(ref);
      for (const word of tokenizeKfgqpcUthmani(row.aya_text).words) {
        const reading = shubahQila(word);
        if (!reading) continue;
        found.push(ref);
        if (word.letters[reading.qafIndex]?.vowel !== "kasra") mistakes.push(ref);
      }
    }
    expect(found).toEqual(raw);
    expect(found.length).toBeGreaterThan(30);
    expect(mistakes).toEqual([]);
  }
}, 120_000);
