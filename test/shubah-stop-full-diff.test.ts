import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF, JEEM, LAM, NOON, REH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { stopNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for the parsed word at the cited sakt and stop contrasts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const failures: string[] = [];
  const entries = SHUBAH_FARSH.filter((e) => stopNames.has(e.word));
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`;
    const aw = tokenizeKfgqpcUthmani(sm.get(ref)!).words[e.wordIndex]!;
    const bw = tokenizeKfgqpcUthmani(hm.get(ref)!).words[e.wordIndex]!;
    const sig = (w: typeof aw): Array<Array<number | string | boolean | null>> => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = sig(aw), y = sig(bw);
    const clear = (base: number, fields: number[]) => {
      const p = aw.letters.map((l) => l.base).lastIndexOf(base), q = bw.letters.map((l) => l.base).lastIndexOf(base);
      if (p < 0 || q < 0) { failures.push(`${ref}:${e.word}:missing letter`); return; }
      for (const k of fields) { x[p]![k] = null; y[q]![k] = null; }
    };
    if (e.word === "iwajan") clear(JEEM, [1, 2]);
    else if (e.word === "man-before-raq") clear(NOON, [4]);
    else if (e.word === "bal-before-ran") clear(LAM, [4]);
    else if (e.word === "salasila" || e.word.startsWith("qawarir-")) {
      clear(e.word === "salasila" ? LAM : REH, [1, 2]); clear(ALEF, [4]);
    }
    if (JSON.stringify(x) !== JSON.stringify(y)) failures.push(`${ref}:${e.word}`);
  }
  expect(entries).toHaveLength(10);
  expect(failures).toEqual([]);
});
