import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { AIN, ALEF, ALEF_HAMZA_ABOVE, DAGGER_ALIF, DAL, JEEM, LAM, NOON, QAF, SAD, THAL, YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { lexicalShapeNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for each source-described change of word shape and all remaining features", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => lexicalShapeNames.has(e.word));
  expect(entries).toHaveLength(8);
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}`;
    const a = tokenizeKfgqpcUthmani(sm.get(ref)!).words[e.wordIndex]!;
    const b = tokenizeKfgqpcUthmani(hm.get(ref)!).words[e.wordIndex]!;
    const signature = (w: typeof a) => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
    const x = signature(a), y = signature(b);
    if (e.word === "yassaadu") {
      expect(x[1]?.[0], ref).toBe(SAD); expect(x[2]?.[0], ref).toBe(DAGGER_ALIF);
      x.splice(2, 1); expect(x[2]?.[0], ref).toBe(AIN);
      expect(x[2]?.[3], ref).toBe(false); expect(y[2]?.[3], ref).toBe(true);
      x[2]![3] = null; y[2]![3] = null;
    } else if (e.word === "hayıya") {
      expect(x[1]?.[0], ref).toBe(YEH); expect(x[1]?.[1], ref).toBe("kasra"); expect(x[2]?.[0], ref).toBe(YEH);
      x.splice(1, 1); expect(x[1]?.[3], ref).toBe(false); expect(y[1]?.[3], ref).toBe(true);
      x[1]![3] = null; y[1]![3] = null;
    } else if (e.word === "nujji") {
      expect(y[1]?.[0], ref).toBe(NOON); y.splice(1, 1);
      expect(x[1]?.[0], ref).toBe(JEEM); expect(x[1]?.[3], ref).toBe(true); expect(y[1]?.[3], ref).toBe(false);
      x[1]![3] = null; y[1]![3] = null;
    } else if (e.word === "qul-rabbi" || e.word === "qul-awalaw") {
      expect([ALEF, DAGGER_ALIF], ref).toContain(y[1]?.[0]); y.splice(1, 1);
      expect(x[0]?.[0], ref).toBe(QAF); expect(x[0]?.[1], ref).toBe("damma"); expect(y[0]?.[1], ref).toBe("fatha");
      expect(x[1]?.[0], ref).toBe(LAM); expect(x[1]?.[1], ref).toBeNull(); expect(y[1]?.[1], ref).toBe("fatha");
      for (const field of [1]) { x[0]![field] = null; y[0]![field] = null; }
      for (const field of [1, 4]) { x[1]![field] = null; y[1]![field] = null; }
    } else if (e.word === "idha") {
      expect(x[2]?.[0], ref).toBe(ALEF); x.splice(2, 1);
      expect(x[1]?.[0], ref).toBe(THAL); expect(x[1]?.[1], ref).toBe("fatha"); expect(y[1]?.[4], ref).toBe(true);
      for (const field of [1, 4]) { x[1]![field] = null; y[1]![field] = null; }
    } else {
      expect(e.word).toBe("dabara"); expect(y[0]?.[0], ref).toBe(ALEF_HAMZA_ABOVE); y.splice(0, 1);
      expect(x[0]?.[0], ref).toBe(DAL); expect(x[0]?.[1], ref).toBe("fatha"); expect(y[0]?.[4], ref).toBe(true);
      for (const field of [1, 4]) { x[0]![field] = null; y[0]![field] = null; }
    }
    expect(x, ref).toEqual(y);
  }
});
