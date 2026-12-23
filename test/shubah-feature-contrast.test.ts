import { contrasts } from "./shubah-proof-cases.js";
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { AIN, ALEF_HAMZA_ABOVE, DAD, DAL, FEH, GHAIN, HAH, HAMZA, JEEM, HEH, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, WAW, YEH, YEH_HAMZA, ZAIN } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";

const sPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
const hPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
// For these source-cited contrasts, the complementary reading-evidence
// test identifies the changed feature and its direction. Here we check the
// rest of each word, including sukūn, for additional lexical differences.

const field = { base: 0, vowel: 1, tanwin: 2, shadda: 3 } as const;
// Source-described additional changes, including written sukūn replacing a
// vowel and the phonetic nūn shadda after tanwīn in 61:8. The latter is
// explained by the adjacent mutimm entry, not by nūrahū in isolation.
const additional: Record<string, number[][]> = {
  yumsikun: [[1, 1], [1, 4], [2, 3]], muhin: [[3, 1], [3, 2]],
  nurahu: [[0, 3], [2, 1], [3, 1], [4, 0]], uff: [[1, 1], [1, 2]],
  rajlik: [[2, 1], [2, 4]], nukuran: [[1, 1], [1, 4]],
  kisfan: [[1, 1], [1, 4]], munjuka: [[1, 1], [2, 3]],
  urban: [[1, 1], [1, 4]], balighun: [[3, 1], [3, 2]], nudhuran: [[1, 1], [1, 4]],
  musin: [[1, 1], [2, 3]], litukmilu: [[3, 1], [3, 4], [4, 3]],
  qadruhu: [[1, 1], [1, 4]], juzan: [[1, 1], [1, 4]], juzun: [[1, 1], [1, 4]],
  arina: [[1, 1], [1, 4]], juruf: [[1, 1], [1, 4]], nunajji: [[1, 1], [2, 3]],
  "kulli-zawjayn": [[1, 1], [1, 2]], "in-kullan": [[2, 1], [2, 3]], wariqikum: [[2, 1], [2, 4]],
  yanfatirna: [[1, 0], [1, 1], [3, 1], [3, 3]], "inna-hadhani": [[1, 1], [1, 3], [1, 4]],
  liyubdilannahum: [[3, 1], [3, 4], [4, 3]], yudaafu: [[4, 1], [4, 4]], yakhludu: [[4, 1], [4, 4]],
};
it.skipIf(!existsSync(sPath) || !existsSync(hPath))(
  "accounts for all parsed features in the specified farsh contrasts", () => {
    const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(sPath, "utf8"));
    const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hPath, "utf8"));
    const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
    const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
    const failures: string[] = [];
    const word = (text: string, index: number) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[index]!;
    for (const entry of SHUBAH_FARSH.filter((e) => contrasts[e.word])) {
      const ref = `${entry.surah}:${entry.ayah}:${entry.wordIndex}:${entry.word}`;
      const a = word(sm.get(`${entry.surah}:${entry.ayah}`)!, entry.wordIndex);
      const b = word(hm.get(`${entry.surah}:${entry.ayah}`)!, entry.wordIndex);
      const signature = (w: typeof a) => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
      const x = signature(a), y = signature(b);
      const differences = x.flatMap((letter, i) => letter.flatMap((value, j) => value !== y[i]?.[j] ? [[i, j]] : []));
      // Prefixes move ʿayn and the following alif in these two families.
      const specialIndex = entry.word === "niimma" ? a.letters.findIndex((l) => l.base === AIN)
        : entry.word === "thamud" ? a.letters.findIndex((l) => l.base === DAL) : -1;
      const at = (base: number, fields: number[]) => fields.map((k) => [a.letters.findIndex((l) => l.base === base), k]);
      const twoVowels: Record<string, [number, number]> = {
        ahalla: [ALEF_HAMZA_ABOVE, HAH], ahsanna: [ALEF_HAMZA_ABOVE, SAD],
        yasrif: [YEH, REH], hurrima: [HAH, REH], ustukhlifa: [TEH, LAM], umudin: [AIN, MEEM], mujraha: [MEEM, REH], fayashtakum: [YEH, HAH], manzilan: [MEEM, ZAIN], yazhar: [YEH, HEH], yudkhalun: [YEH, KHAH], ustuhikka: [TEH, HAH],
        yadillu: [YEH, DAD], yarjiu: [YEH, JEEM], lakhusifa: [KHAH, SEEN],
      };
      const pair = twoVowels[entry.word];
      const sourceChanges = pair ? [...at(pair[0], [1]), ...at(pair[1], [1])].sort((u, v) => u[0]! - v[0]!)
        : entry.word === "talaqqaf" ? [...at(LAM, [1, 4]), ...at(QAF, [3])]
        : entry.word === "ladunni" ? [...at(DAL, [1]), ...at(NOON, [3])]
        : entry.word === "udkhulu" ? [[0, 0], [0, 1], ...at(KHAH, [1])]
        : entry.word === "amrahu" ? [...at(REH, [1]), ...at(HEH, [1]), [a.letters.length - 1, 0]]
        : entry.word === "atuni-after-radman" || entry.word === "atuni-after-qala" ? [[0, 0], [0, 1], [1, 0], [1, 4]]
        : entry.word === "tunazzalu" ? [...at(TEH, [0]), ...at(ZAIN, [1])]
        : entry.word === "liyuwaf" ? [[a.letters.flatMap((l, i) => l.base === WAW ? [i] : [])[1]!, 1], ...at(FEH, [3])]
        : entry.word === "faamiyat" ? [...at(AIN, [1]), ...at(MEEM, [3])]
        : entry.word === "jibril" ? [...at(JEEM, [1]), ...at(REH, [1]), ...at(YEH_HAMZA, [0, 1])]
        : entry.word === "musadah" ? at(WAW, [0, 4])
        : entry.word === "nasb" ? [...at(NOON, [1]), ...at(SAD, [1, 4])]
        : entry.word === "daban" ? at(ALEF_HAMZA_ABOVE, [1, 4])
        : entry.word === "mutimm" ? [1, 2].map((k) => [a.letters.map((l) => l.base).lastIndexOf(MEEM), k])
        : entry.word === "yanshau" ? [...at(YEH, [1]), ...at(NOON, [1]), ...at(SHEEN, [3])]
        : entry.word === "tassaqat" ? [...at(TEH, [1]), ...at(SEEN, [3]), ...at(QAF, [1])]
        : entry.word === "sudfayn" ? [...at(SAD, [1]), ...at(DAL, [1, 4])]
        : entry.word === "yalqawn" ? [...at(YEH, [1]), ...at(LAM, [1, 4]), ...at(QAF, [3])]
        : entry.word === "yasmaun" ? [...at(SEEN, [1, 3, 4]), ...at(MEEM, [3])]
        : entry.word === "hamalna" ? [...at(HAH, [1]), ...at(MEEM, [1, 3])]
        : entry.word === "jazau" ? at(HAMZA, [1, 2])
        : entry.word === "wadaatu" ? [...at(AIN, [1, 4]), ...at(TEH, [1, 4])]
        : entry.word === "yathurna" ? [...at(TAH, [1, 3, 4]), ...at(HEH, [1, 3])]
        : entry.word === "shanaan" ? at(NOON, [1, 4])
        : entry.word === "yughshi" ? [...at(GHAIN, [1, 4]), ...at(SHEEN, [3])]
        : entry.word === "munzal" ? [...at(NOON, [1]), ...at(ZAIN, [3])]
        : entry.word === "mayyit-indefinite" ? at(YEH, [1, 3, 4])
        : undefined;
      const expected = sourceChanges ?? (entry.word === "niimma" ? [[specialIndex, 1], [specialIndex, 4]]
        : entry.word === "thamud" ? [[specialIndex, 1], [specialIndex, 2], [specialIndex + 1, 4]]
        : entry.word === "salawatika" && ref.startsWith("9:103:") ? [[2, 1], [4, 1]]
        : additional[entry.word]);
      const agrees = expected ? JSON.stringify(differences) === JSON.stringify(expected) :
        differences.length === 1 && differences[0]?.[1] === field[contrasts[entry.word]!];
      if (x.length !== y.length || !agrees) failures.push(`${ref}: ${JSON.stringify(differences)}`);
    }
    expect(failures).toEqual([]);
  }, 120_000,
);
