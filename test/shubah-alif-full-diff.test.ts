import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { DAGGER_ALIF } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { alifCases } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for the complete lexical difference in the specified long-alif cases", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const failures: string[] = [];
  const entries = SHUBAH_FARSH.filter((e) => Object.hasOwn(alifCases, e.word));
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`, spec = alifCases[e.word]!;
    const aw = tokenizeKfgqpcUthmani(sm.get(ref)!).words[e.wordIndex]!;
    const bw = tokenizeKfgqpcUthmani(hm.get(ref)!).words[e.wordIndex]!;
    const sig = (w: typeof aw): Array<Array<number | string | boolean | null>> => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = sig(aw), y = sig(bw), carrying = spec.side === "shubah" ? aw : bw, target = spec.side === "shubah" ? x : y;
    const i = carrying.letters.findIndex((l, index) => l.base === spec.after.codePointAt(0) && carrying.letters[index + 1]?.base === DAGGER_ALIF);
    if (i < 0) { failures.push(`${ref}:${e.word}:missing specified alif`); continue; }
    target.splice(i + 1, 1);
    if (JSON.stringify(x) !== JSON.stringify(y)) failures.push(`${ref}:${e.word}`);
  }
  expect(entries).toHaveLength(10);
  expect(failures).toEqual([]);
});
