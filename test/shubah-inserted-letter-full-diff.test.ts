import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { insertedLetters } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for the source-described extra letters and all remaining parsed features", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => Object.hasOwn(insertedLetters, e.word));
  expect(entries).toHaveLength(3);
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`, spec = insertedLetters[e.word]!;
    const a = tokenizeKfgqpcUthmani(sm.get(ref)!).words[e.wordIndex]!;
    const b = tokenizeKfgqpcUthmani(hm.get(ref)!).words[e.wordIndex]!;
    const signature = (w: typeof a) => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = signature(a), y = signature(b), target = spec.side === "shubah" ? x : y;
    const matching = target.flatMap((letter, index) => letter[0] === spec.base.codePointAt(0) ? [index] : []);
    const index = spec.last ? matching.at(-1) : matching[0];
    expect(index, ref).toBeDefined();
    target.splice(index!, 1);
    expect(x, ref).toEqual(y);
  }
});
