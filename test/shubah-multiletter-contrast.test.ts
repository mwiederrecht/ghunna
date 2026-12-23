import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, DAGGER_ALIF, FEH, HAMZA, HEH, KAF, KHAH, LAM, REH, SHEEN, TEH, WAW } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
// Derived from the poem and al-Wāfī 710, 826 and 943. Every letter and
// vocalic feature is specified, rather than merely asserting one change.
const atom = (base: number, vowel: string | null = null, tanwin: string | null = null, shadda = false, sukun = false) =>
  [base, vowel, tanwin, shadda, sukun];
const cases = [
  { ref: "7:190", index: 5, s: [atom(SHEEN, "kasra"), atom(REH, null, null, false, true), atom(KAF, null, "fath"), atom(ALEF)],
    h: [atom(SHEEN, "damma"), atom(REH, "fatha"), atom(KAF, "fatha"), atom(ALEF), atom(HAMZA, "fatha")] },
  { ref: "17:76", index: 10, s: [atom(KHAH, "fatha"), atom(LAM, null, null, false, true), atom(FEH, "fatha"), atom(KAF, "fatha")],
    h: [atom(KHAH, "kasra"), atom(LAM, "fatha"), atom(DAGGER_ALIF), atom(FEH, "fatha"), atom(KAF, "fatha")] },
  { ref: "27:87", index: 16, s: [atom(HAMZA, "fatha"), atom(ALEF), atom(TEH, "damma"), atom(WAW), atom(HEH, "damma")],
    h: [atom(ALEF_HAMZA_ABOVE, "fatha"), atom(TEH, "fatha"), atom(WAW, null, null, false, true), atom(HEH, "damma")] },
];
it.skipIf(paths.some((p) => !existsSync(p)))("checks complete source-described multi-letter contrasts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
  const signature = (text: string, index: number) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[index]!.letters
    .map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun]);
  for (const entry of cases) {
    expect(signature(sm.get(entry.ref)!, entry.index), `${entry.ref} Shuʿbah`).toEqual(entry.s);
    expect(signature(hm.get(entry.ref)!, entry.index), `${entry.ref} Ḥafṣ`).toEqual(entry.h);
  }
});
