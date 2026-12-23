import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { DAGGER_ALIF, SMALL_WAW, SMALL_YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { alifAndVowelNames } from "./shubah-proof-cases.js";

type Spec = { side: "shubah" | "hafs"; after: string; fields: Array<[string, number[]]> };
// The features are precisely those named by the poem and al-Wāfī. Direction
// is checked separately against each cited reading in reading-evidence.test.
const specs: Record<string, Spec> = {
  qatalu: { side: "shubah", after: "ق", fields: [["ق", [1]], ["ت", [1]]] },
  asawirah: { side: "shubah", after: "س", fields: [["س", [1, 4]]] },
  masakinihim: { side: "shubah", after: "س", fields: [["س", [1, 4]], ["ك", [1]]] },
  kitabihi: { side: "shubah", after: "ت", fields: [["ك", [1]], ["ت", [1]]] },
  lilkitab: { side: "shubah", after: "ت", fields: [["ك", [1]], ["ت", [1]]] },
  azman: { side: "hafs", after: "ظ", fields: [["ع", [1]], ["ظ", [1, 4]]] },
  "al-azm": { side: "hafs", after: "ظ", fields: [["ع", [1]], ["ظ", [1, 4]]] },
  hifzan: { side: "hafs", after: "ح", fields: [["ح", [1]], ["ف", [1, 4]]] },
  hirm: { side: "hafs", after: "ر", fields: [["ح", [1]], ["ر", [1, 4]]] },
  risalatihi: { side: "shubah", after: "ل", fields: [["ت", [1]], ["ه", [1]]] },
};
const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for each cited alif and accompanying vowels in the complete words", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => alifAndVowelNames.has(e.word));
  expect(entries).toHaveLength(10);
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`, spec = specs[e.word]!;
    const a = tokenizeKfgqpcUthmani(sm.get(ref)!).words[e.wordIndex]!;
    const b = tokenizeKfgqpcUthmani(hm.get(ref)!).words[e.wordIndex]!;
    const signature = (w: typeof a) => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = signature(a), y = signature(b), target = spec.side === "shubah" ? x : y;
    const index = target.findIndex((l, i) => l[0] === spec.after.codePointAt(0) && target[i + 1]?.[0] === DAGGER_ALIF);
    expect(index, ref).toBeGreaterThanOrEqual(0);
    target.splice(index + 1, 1);
    for (const [base, fields] of spec.fields) {
      const xi = x.findIndex((l) => l[0] === base.codePointAt(0));
      const yi = y.findIndex((l) => l[0] === base.codePointAt(0));
      expect(xi, ref).toBeGreaterThanOrEqual(0); expect(yi, ref).toBe(xi);
      for (const field of fields) {
        expect(x[xi]![field], `${ref}:${base}:${field}`).not.toEqual(y[yi]![field]);
        x[xi]![field] = null; y[yi]![field] = null;
      }
    }
    if (e.word === "risalatihi") {
      expect(x.at(-1)?.[0], ref).toBe(SMALL_YEH);
      expect(y.at(-1)?.[0], ref).toBe(SMALL_WAW);
      x.at(-1)![0] = null; y.at(-1)![0] = null;
    }
    expect(x, ref).toEqual(y);
  }
});
