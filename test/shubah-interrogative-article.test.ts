import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_AL_IMRAN_OPENING, SHUBAH_HA_ANTUM, SHUBAH_INTERROGATIVE_ARTICLE, SHUBAH_IN_WORD_HAMZAS, shubahSecondSakinHamza } from "../src/riwayat/shubah/usul.js";

it("retains both shared treatments, with the preferred replacement first", () => {
  expect(SHUBAH_INTERROGATIVE_ARTICLE.readings).toEqual(["replace-with-alif-six", "ease-without-separating-alif"]);
  for (const key of ["secondFatha", "secondKasra", "secondDamma"] as const) {
    expect(SHUBAH_IN_WORD_HAMZAS[key]).toEqual(["realize-both-without-separating-alif"]);
  }
});
it("keeps both lengths on mīm when Āl ʿImrān joins the divine name", () => {
  expect(SHUBAH_AL_IMRAN_OPENING.continued).toEqual({ mimFinalVowel: "fatha", mimMadd: [6, 2], divineNameLam: "heavy" });
  expect(SHUBAH_AL_IMRAN_OPENING.stopped).toEqual({ mimFinalVowel: null, mimMadd: [6] });
});
it("replaces a sākin second hamzah after the realized first hamzah", () => {
  expect(shubahSecondSakinHamza({ first: "qat", startsFresh: false, firstVowel: "fatha" })).toEqual({ line: 225, reading: "replace-alif", length: 2 });
  expect(shubahSecondSakinHamza({ first: "wasl", startsFresh: true, firstVowel: "kasra" })).toEqual({ line: 225, reading: "replace-ya", length: 2 });
  expect(shubahSecondSakinHamza({ first: "wasl", startsFresh: true, firstVowel: "damma" })).toEqual({ line: 225, reading: "replace-waw", length: 2 });
  expect(shubahSecondSakinHamza({ first: "wasl", startsFresh: false, firstVowel: "kasra" })).toEqual({ line: 225, reading: "keep-hamza" });
  expect(shubahSecondSakinHamza({ first: "wasl", startsFresh: true, firstVowel: null })).toBeUndefined();
});
const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((path) => !existsSync(path)))("locates all six cited article words in both texts", () => {
  for (const path of paths) {
    const rows: Array<{ sura_no?: number; sora?: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
    for (const site of SHUBAH_INTERROGATIVE_ARTICLE.locations) {
      const row = rows.find((r) => (r.sura_no ?? r.sora) === site.surah && r.aya_no === site.ayah)!;
      const text = row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
      const word = tokenizeKfgqpcUthmani(text).words[site.wordIndex]!;
      expect([...text].slice(word.start, word.end).join("").startsWith("ءَآل"), `${site.surah}:${site.ayah}`).toBe(true);
    }
  }
});

it("treats hā-antum as munfaṣil with a realized hamzah", () => {
  expect(SHUBAH_HA_ANTUM).toEqual({ line: 560, ha: "attention-particle", hamza: "realized", madd: "munfasil", durations: [4] });
});
