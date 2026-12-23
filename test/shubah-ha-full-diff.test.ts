import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { HEH, QAF, SMALL_YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_HA_KINAYAH } from "../src/riwayat/shubah/ha-kinayah.js";
import { haNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for every parsed feature at the differing hāʾ cases", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const failures: string[] = [];
  let checked = 0;
  for (const entry of SHUBAH_HA_KINAYAH.filter((e) => haNames.has(e.word))) for (const location of entry.locations) {
    const ref = `${location.surah}:${location.ayah}`;
    const a = tokenizeKfgqpcUthmani(sm.get(ref)!), b = tokenizeKfgqpcUthmani(hm.get(ref)!);
    for (const i of location.wordIndices) {
      const aw = a.words[i]!, bw = b.words[i]!;
      const sig = (w: typeof aw): Array<Array<number | string | boolean | null>> => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
      const x = sig(aw), y = sig(bw);
      const p = aw.letters.map((l) => l.base).lastIndexOf(HEH), q = bw.letters.map((l) => l.base).lastIndexOf(HEH);
      if (p < 0 || q < 0) { failures.push(`${ref}:${entry.word}:missing hāʾ`); continue; }
      if (entry.word === "yattaqhi") {
        const aq = aw.letters.findIndex((l) => l.base === QAF), bq = bw.letters.findIndex((l) => l.base === QAF);
        if (aq < 0 || bq < 0) { failures.push(`${ref}:${entry.word}:missing qāf`); continue; }
        for (const k of [1, 4]) { x[aq]![k] = null; y[bq]![k] = null; }
      } else {
        if (bw.letters[q + 1]?.base !== SMALL_YEH) { failures.push(`${ref}:${entry.word}:missing ṣilah`); continue; }
        y.splice(q + 1, 1);
      }
      for (const k of [1, 4]) { x[p]![k] = null; y[q]![k] = null; }
      checked++;
      if (JSON.stringify(x) !== JSON.stringify(y)) failures.push(`${ref}:${entry.word}:${i}`);
    }
  }
  expect(checked).toBe(9);
  expect(failures).toEqual([]);
});
