import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahTurjauAlUmur } from "../src/riwayat/shubah/lexical-variants.js";
import { JEEM, TEH } from "../src/chars.js";

it("recognizes turjaʿu only when followed by al-umūr", () => {
  const words = tokenizeKfgqpcUthmani("تُرۡجَعُ ٱلۡأُمُورُ").words;
  expect(shubahTurjauAlUmur(words[0]!, words[1])).toEqual({ line: 507, shubah: "passive", hafs: "passive" });
  expect(shubahTurjauAlUmur(words[0]!, undefined)).toBeUndefined();
  expect(shubahTurjauAlUmur(words[0]!, tokenizeKfgqpcUthmani("ٱللَّهِ").words[0])).toBeUndefined();
});
const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((path) => !existsSync(path)))("censuses both texts for all forms of turjaʿu al-umūr", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  for (const rows of [s, h]) {
    const found: string[] = [], raw: string[] = [], mistakes: string[] = [];
    for (const row of rows) {
      const ref = `${"sura_no" in row ? row.sura_no : row.sora}:${row.aya_no}`;
      // Independent raw-spelling census, used as evidence only.
      for (const _ of row.aya_text.matchAll(/(?:^|[ \u00a0])(?:[وف]َ)?تُرۡجَعُ[ \u00a0]+ٱلۡأُمُورُ/gu)) raw.push(ref);
      const text = row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
      const words = tokenizeKfgqpcUthmani(text).words;
      for (let i = 0; i < words.length; i++) {
        const word = words[i]!;
        if (!shubahTurjauAlUmur(word, words[i + 1])) continue;
        found.push(ref);
        if (word.letters.find((l) => l.base === TEH)?.vowel !== "damma" || word.letters.find((l) => l.base === JEEM)?.vowel !== "fatha") mistakes.push(ref);
      }
    }
    expect(found).toEqual(raw);
    expect(found.length).toBeGreaterThan(1);
    expect(mistakes).toEqual([]);
  }
}, 120_000);
