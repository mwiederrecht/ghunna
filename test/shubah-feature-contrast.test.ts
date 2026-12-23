import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";

const sPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
const hPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
// For these source-cited contrasts, the complementary reading-evidence
// test identifies the changed feature and its direction. Here we check the
// rest of each word, including sukūn, for additional lexical differences.
const contrasts: Record<string, "vowel" | "tanwin" | "shadda"> = {
  "risalatihi-anam": "vowel", yassaadu: "shadda", salawatika: "vowel", juruf: "vowel",
  tuqattaa: "vowel", yihiddi: "vowel", nunajji: "shadda", "kulli-zawjayn": "tanwin", thamud: "tanwin",
  yaqubu: "vowel", saidu: "vowel", "in-kullan": "shadda", hifzan: "vowel", zarin: "tanwin", nakhilin: "tanwin",
  raqin: "shadda", wariqikum: "vowel", utiyyan: "vowel", jithiyyan: "vowel", siliyyan: "vowel", nujuma: "vowel",
  yanfatirna: "shadda", "inna-hadhani": "shadda", turda: "vowel", yuqatilun: "vowel", "rabbi-after-qul": "shadda",
  nujji: "shadda", hirm: "vowel", azman: "vowel", "al-azm": "vowel", alimu: "vowel", "arbaa-shahadat": "vowel",
  "al-khamisah": "vowel", "ghayra-uli": "vowel", yusabbah: "vowel", liyubdilannahum: "shadda",
  yudaafu: "vowel", yakhludu: "vowel", "al-munshiat": "vowel", "al-musaddiqin": "shadda", "al-musaddiqat": "shadda",
  unshuzu: "vowel", fanshuzu: "vowel", "min-after-qawarir": "shadda", "al-birr": "vowel", musin: "shadda",
  litukmilu: "shadda", qadruhu: "vowel", wasiyyatan: "tanwin", juzan: "vowel", juzun: "vowel", niimma: "vowel",
  hajj: "vowel", "yusa-biha": "vowel", "al-awwalin": "shadda", nukadhdhibu: "vowel", khifyah: "vowel", arina: "vowel",
  baynakum: "vowel", harajan: "vowel", yarishun: "vowel", "ibna-ummi": "vowel",
  madhirah: "tanwin", yumsikun: "shadda", muhin: "tanwin", kayda: "vowel",
  silm: "vowel", nurahu: "vowel", matau: "vowel", ghayri: "vowel",
  malaikatu: "vowel", qadarna: "shadda", nasqikum: "vowel", uff: "tanwin", qustas: "vowel",
  mahlak: "vowel", ansanihi: "vowel", saddayn: "vowel", saddan: "vowel",
  nisyan: "vowel", "man-tahtaha": "vowel", "lakum-after-uff": "shadda",
  rajlik: "vowel",
  nukuran: "vowel", "thalatha-awrat": "vowel", yajalu: "vowel", "laka-after-yajal": "shadda",
  kisfan: "vowel", nazzala: "shadda", "ar-ruh": "vowel", "al-amin": "vowel", ruhbi: "vowel",
  "baynakum-mawadda": "vowel", munjuka: "shadda", alamin: "vowel", yattakhidhuha: "vowel",
  maqam: "vowel", alimin: "tanwin", "ar-rihu": "vowel", "al-kafur": "vowel",
  tanzilu: "vowel", faazazna: "shadda", "al-kawakib": "vowel", "allahu-rabbukum": "vowel",
  rabbukum: "vowel", rabb: "vowel", ghassaq: "shadda", "al-fasad": "vowel", faattaliu: "vowel",
  ahsanu: "vowel", alayhi: "vowel", mithlu: "vowel",
  urban: "vowel", balighun: "tanwin", nusuhan: "vowel", khudrin: "tanwin", tusla: "vowel",
  nazzaah: "tanwin", "rabbil-mashriq": "vowel", "ar-rijz": "vowel", nudhuran: "vowel", suirat: "shadda",
};
const field = { vowel: 1, tanwin: 2, shadda: 3 } as const;
// Source-described additional changes, including written sukūn replacing a
// vowel and the phonetic nūn shadda after tanwīn in 61:8. The latter is
// explained by the adjacent mutimm entry, not by nūrahū in isolation.
const additional: Record<string, number[][]> = {
  yumsikun: [[1, 1], [1, 4], [2, 3]], muhin: [[3, 1], [3, 2]],
  nurahu: [[0, 3], [2, 1], [3, 1], [4, 0]], uff: [[1, 1], [1, 2]],
  rajlik: [[2, 1], [2, 4]], nukuran: [[1, 1], [1, 4]],
  kisfan: [[1, 1], [1, 4]], munjuka: [[1, 1], [2, 3]],
  urban: [[1, 1], [1, 4]], balighun: [[3, 1], [3, 2]], nudhuran: [[1, 1], [1, 4]],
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
      const expected = additional[entry.word];
      const agrees = expected ? JSON.stringify(differences) === JSON.stringify(expected) :
        differences.length === 1 && differences[0]?.[1] === field[contrasts[entry.word]!];
      if (x.length !== y.length || !agrees) failures.push(`${ref}: ${JSON.stringify(differences)}`);
    }
    expect(failures).toEqual([]);
  }, 120_000,
);
