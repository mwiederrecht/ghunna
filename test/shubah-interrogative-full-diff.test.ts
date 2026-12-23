import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { HAMZA_FAMILY } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { interrogativeNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for the added interrogative hamzah and the rest of each word", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => interrogativeNames.has(e.word));
  expect(entries).toHaveLength(5);
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`;
    const a = tokenizeKfgqpcUthmani(sm.get(ref)!).words[e.wordIndex]!;
    const b = tokenizeKfgqpcUthmani(hm.get(ref)!).words[e.wordIndex]!;
    const signature = (w: typeof a) => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = signature(a), y = signature(b);
    expect(HAMZA_FAMILY.has(a.letters[0]!.base), ref).toBe(true);
    expect(a.letters[0]!.vowel, ref).toBe("fatha");
    expect(HAMZA_FAMILY.has(a.letters[1]!.base), ref).toBe(true);
    expect(HAMZA_FAMILY.has(b.letters[0]!.base), ref).toBe(true);
    x.shift();
    // The second hamzah has a different orthographic seat after the deletion.
    x[0]![0] = y[0]![0]!;
    expect(x, ref).toEqual(y);
  }
});
