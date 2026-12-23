import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF_MAKSURA, DAGGER_ALIF, NOON, SAD, YEH, ZAIN } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { finalLongVowelNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for the source-described final long vowel and remaining word features", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => finalLongVowelNames.has(e.word));
  expect(entries).toHaveLength(2);
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`;
    const a = tokenizeKfgqpcUthmani(sm.get(ref)!).words[e.wordIndex]!;
    const b = tokenizeKfgqpcUthmani(hm.get(ref)!).words[e.wordIndex]!;
    const signature = (w: typeof a) => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = signature(a), y = signature(b);
    const index = x.findIndex((l, i) => l[0] === ALEF_MAKSURA && x[i + 1]?.[0] === DAGGER_ALIF);
    expect(index, ref).toBeGreaterThanOrEqual(0);
    expect(y[index]?.[0], ref).toBe(YEH);
    x.splice(index + 1, 1); x[index]![0] = YEH;
    const base = e.word === "yusa-biha" ? SAD : ZAIN;
    const vowel = x.findIndex((l) => l[0] === base);
    expect(x[vowel]?.[1], ref).toBe("fatha"); expect(y[vowel]?.[1], ref).toBe("kasra");
    x[vowel]![1] = null; y[vowel]![1] = null;
    if (e.word === "yujaza") {
      expect(x[0]?.[0], ref).toBe(YEH); expect(y[0]?.[0], ref).toBe(NOON);
      x[0]![0] = null; y[0]![0] = null;
    }
    expect(x, ref).toEqual(y);
  }
});
