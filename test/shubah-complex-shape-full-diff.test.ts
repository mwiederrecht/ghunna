import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, DAGGER_ALIF, HAMZA, HAMZA_FAMILY, HEH, NOON, SMALL_WAW, SMALL_YEH, TEH, TEH_MARBUTA, THAL, WAW, YEH, YEH_HAMZA } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { complexShapeNames } from "./shubah-proof-cases.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("accounts for the cited complex forms and every remaining parsed feature", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const entries = SHUBAH_FARSH.filter((e) => complexShapeNames.has(e.word));
  expect(entries).toHaveLength(16);
  const failures: string[] = [];
  for (const e of entries) {
    const ref = `${e.surah}:${e.ayah}:${e.word}`;
    try {
      const a = tokenizeKfgqpcUthmani(sm.get(`${e.surah}:${e.ayah}`)!).words[e.wordIndex]!;
      const b = tokenizeKfgqpcUthmani(hm.get(`${e.surah}:${e.ayah}`)!).words[e.wordIndex]!;
      const signature = (w: typeof a) => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
      const x = signature(a), y = signature(b);
      const mask = (index: number, fields: number[]) => { for (const field of fields) { x[index]![field] = null; y[index]![field] = null; } };
      if (e.word === "aamantum") {
        expect(x[0]?.[0]).toBe(HAMZA); expect(x[1]?.[0]).toBe(ALEF_HAMZA_ABOVE); expect(x[1]?.[1]).toBe("fatha");
        expect(x[2]?.[0]).toBe(DAGGER_ALIF); expect(y[1]?.[0]).toBe(ALEF);
        x.splice(1, 1); x[1]![0] = ALEF;
      } else if (e.word === "mikaal") {
        expect(x[4]?.[0]).toBe(DAGGER_ALIF); expect(x[5]?.[0]).toBe(HAMZA); expect(x[5]?.[1]).toBe("kasra"); expect(x[6]?.[0]).toBe(YEH);
        expect(y[4]?.[0]).toBe(ALEF_MAKSURA); expect(y[5]?.[0]).toBe(DAGGER_ALIF); x.splice(4, 3); y.splice(4, 2);
      } else if (e.word === "fadhanu") {
        expect(x[1]?.[0]).toBe(HAMZA); expect(x[1]?.[1]).toBe("fatha"); expect(x[2]?.[0]).toBe(ALEF);
        expect(y[1]?.[0]).toBe(ALEF_HAMZA_ABOVE); expect(y[1]?.[4]).toBe(true); x.splice(2, 1);
        expect(x[2]?.[0]).toBe(THAL); expect(x[2]?.[1]).toBe("kasra"); expect(y[2]?.[1]).toBe("fatha"); mask(1, [0, 1, 4]); mask(2, [1]);
      } else if (e.word === "al-awwalin") {
        expect(y[6]?.[0]).toBe(DAGGER_ALIF); y.splice(6, 1);
        expect(x[3]?.[0]).toBe(WAW); expect(x[3]?.[3]).toBe(true); expect(y[3]?.[4]).toBe(true);
        expect(x[4]?.[1]).toBe("kasra"); expect(y[4]?.[1]).toBe("fatha"); expect(x[6]?.[1]).toBe("fatha"); expect(y[6]?.[1]).toBe("kasra");
        mask(3, [1, 3, 4]); mask(4, [1]); mask(5, [1]); mask(6, [1]);
      } else if (e.word === "risalatihi-anam") {
        expect(x[2]?.[0]).toBe(DAGGER_ALIF); expect(y[2]?.[0]).toBe(ALEF); x[2]![0] = ALEF;
        expect(x[4]?.[0]).toBe(DAGGER_ALIF); x.splice(4, 1);
        expect(x[4]?.[0]).toBe(TEH); expect(x[4]?.[1]).toBe("kasra"); expect(y[4]?.[1]).toBe("fatha");
        expect(x[5]?.[0]).toBe(HEH); expect(x[5]?.[1]).toBe("kasra"); expect(y[5]?.[1]).toBe("damma");
        expect(x[6]?.[0]).toBe(SMALL_YEH); expect(y[6]?.[0]).toBe(SMALL_WAW); mask(4, [1]); mask(5, [1]); mask(6, [0]);
      } else if (e.word === "bais") {
        expect(x[1]?.[0]).toBe(YEH); expect(x[1]?.[4]).toBe(true); expect(y[2]?.[0]).toBe(YEH);
        x.splice(1, 1); y.splice(2, 1); expect(x[1]?.[0]).toBe(HAMZA); expect(x[1]?.[1]).toBe("fatha"); expect(y[1]?.[1]).toBe("kasra"); mask(1, [1]);
      } else if (e.word === "murjaun") {
        expect(x[3]?.[0]).toBe(HAMZA); expect(x[3]?.[1]).toBe("damma"); expect(x[4]?.[0]).toBe(WAW);
        expect(y[3]?.[0]).toBe(WAW); expect(y[3]?.[4]).toBe(true); x.splice(3, 2); y.splice(3, 1);
      } else if (e.word === "lifityatihi") {
        expect(y[4]?.[0]).toBe(DAGGER_ALIF); y.splice(4, 1);
        expect(x[4]?.[0]).toBe(TEH); expect(y[4]?.[0]).toBe(NOON); mask(4, [0]);
      } else if (e.word === "liyasua") {
        expect(x.slice(3)).toEqual([[WAW, null, null, false, false, null], [ALEF_HAMZA_ABOVE, "fatha", null, false, false, null]]);
        expect(y.slice(3)).toEqual([[HAMZA, "damma", null, false, false, null], [WAW, null, null, false, false, null], [ALEF, null, null, false, true, null]]);
        x.splice(3); y.splice(3);
      } else if (e.word === "ladunhi") {
        expect(x[4]?.[0]).toBe(SMALL_YEH); x.splice(4, 1);
        expect(x[1]?.[1]).toBeNull(); expect(y[1]?.[1]).toBe("damma"); expect(x[2]?.[1]).toBe("kasra"); expect(y[2]?.[4]).toBe(true);
        expect(x[3]?.[1]).toBe("kasra"); expect(y[3]?.[1]).toBe("damma"); mask(1, [1]); mask(2, [1, 4]); mask(3, [1]);
      } else if (e.word === "hamiyah") {
        expect(x[1]?.[0]).toBe(DAGGER_ALIF); x.splice(1, 1);
        expect(x[2]?.[0]).toBe(YEH); expect(y[2]?.[0]).toBe(YEH_HAMZA); mask(2, [0]);
      } else if (e.word === "durriun") {
        expect(x[3]?.[0]).toBe(HAMZA); expect(x[3]?.[2]).toBe("damm"); x.splice(3, 1);
        expect(x[2]?.[0]).toBe(YEH); expect(y[2]?.[3]).toBe(true); expect(y[2]?.[2]).toBe("damm"); mask(2, [2, 3]);
      } else if (e.word === "athari") {
        expect(y[3]?.[0]).toBe(DAGGER_ALIF); y.splice(3, 1); expect(y[1]?.[0]).toBe(ALEF); y.splice(1, 1);
        expect(HAMZA_FAMILY.has(x[0]?.[0] as number)).toBe(true); expect(HAMZA_FAMILY.has(y[0]?.[0] as number)).toBe(true); mask(0, [0]);
      } else {
        expect(e.word).toBe("nimatan"); expect(y[4]?.[0]).toBe(SMALL_WAW); y.splice(4, 1);
        expect(x[1]?.[4]).toBe(true); expect(y[1]?.[1]).toBe("fatha");
        expect(x[3]?.[0]).toBe(TEH_MARBUTA); expect(x[3]?.[2]).toBe("fath"); expect(y[3]?.[0]).toBe(HEH); expect(y[3]?.[1]).toBe("damma");
        mask(1, [1, 4]); mask(3, [0, 1, 2]);
      }
      expect(x).toEqual(y);
    } catch (error) { failures.push(`${ref}: ${error instanceof Error ? error.message : String(error)}`); }
  }
  expect(failures).toEqual([]);
});
