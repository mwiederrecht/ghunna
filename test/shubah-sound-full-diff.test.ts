import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { soundNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("checks that only outcome evidence differs at the specified sound cases", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => soundNames.has(e.word));
  expect(entries).toHaveLength(4);
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`;
    const signature = (text: string) => tokenizeKfgqpcUthmani(text).words[e.wordIndex]!.letters
      .map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    expect(signature(sm.get(ref)!), ref).toEqual(signature(hm.get(ref)!));
  }
});
