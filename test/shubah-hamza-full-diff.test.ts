import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { HAMZA_FAMILY } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { hamzaShapeNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for complete parsed words in the specified hamzah contrasts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => hamzaShapeNames.has(e.word));
  expect(entries).toHaveLength(5);
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`;
    const aw = tokenizeKfgqpcUthmani(sm.get(ref)!).words[e.wordIndex]!;
    const bw = tokenizeKfgqpcUthmani(hm.get(ref)!).words[e.wordIndex]!;
    const sig = (w: typeof aw): Array<Array<number | string | boolean | null>> => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = sig(aw), y = sig(bw);
    const changedBases = x.flatMap((l, i) => l[0] !== y[i]?.[0] ? [i] : []);
    expect(changedBases, ref).toHaveLength(1);
    const i = changedBases[0]!;
    expect(HAMZA_FAMILY.has(aw.letters[i]!.base), ref).toBe(true);
    for (const k of [0, 1]) { x[i]![k] = null; y[i]![k] = null; }
    expect(x, ref).toEqual(y);
  }
});
