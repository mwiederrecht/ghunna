import { expect } from "vitest";
import { SPELLING_ALIFS, WORD_CONTRASTS } from "../src/riwayat/abu-amr/reviewed-weak-families.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";
import { REVIEWED_MOVING_HAMZAS } from "../src/riwayat/abu-amr/reviewed-moving-hamzas.js";
import type { Span } from "./abu-amr-editions.js";

/** Compare a whole word after accounting for seats, non-phonemic marks,
 * alternative tanwin glyphs and initial waṣl. Preserve every other vowel
 * and internal gemination. Do not use the print to assign a reading. */
function form(s: string) {
  return s.replace(/^ا[َُِ][۪۬۟]/u,"ا").replace(/ٱ/gu,"ا").replace(/ـٔ/gu,"ء")
    .replace(/[ئي][ٕٔ]/gu,"ء").replace(/و[ٕٔ]/gu,"ء").replace(/[إأؤئٮ]/gu,"ء")
    .replace(/ى/gu,"ي").replace(/ٗ/gu,"ً").replace(/ٖ/gu,"ٍ").replace(/ٞ/gu,"ٌ")
    .replace(/[^ء-غف-يً-ّٰۥۦ]/gu,"").normalize("NFD").replace(/^(.)([َُِ]?)ّ/u,"$1$2");
}

// Inverse of the individual cited contrasts, Dūrī to Ḥafṣ. A match
// elsewhere in the verse cannot discharge this word. For the two members
// of the 1071 construction each edit is tested on its own side of the join.
const edits: Record<typeof WORD_CONTRASTS[number][0], [string,string][]> = {
  "dakkan-araf-kahf": [["ًا","َاءَ"]],
  "qul-rabbi-anbiya-two": [["ُل","َالَ"]],
  "haulai-alihatan": [["اَ","ءَا"]],
  "lu-luin-hajj-fatir": [["ٍ","ً"]],
  "sayaquluna-allahu-two": [["ال","لِ"],["هُ","هِ"]],
  "dirriun-nur": [["دِ","دُ"],["يء","يّ"]],
  "wa-kullun-atuhu": [["اتُ","تَ"]],
  "al-nashaa-three": [["شَا","ش"]],
  "athari-rahmati-allah": [["ثَ","اثَٰ"]],
  "al-tanaush": [["ء","و"]],
  "sayyi-nominative": [],
  "wa-ukharu-min-shaklihi": [["ءُ","ءَا"]],
  "ibadi-la-khawf-zukhruf": [["دِي","دِ"]],
  "husnan-ahqaf": [["حُس","ءِحسَٰ"]],
  "ataakum-hadid": [["ءَ","ءَا"]],
  "ansaran-lillah-saff": [["ًا","َ"],["لِل","الل"]],
  "qala-innama-adu-jinn": [["َالَ","ُل"]],
  "idha-dabara-muddaththir": [["دَ","ءَد"]],
  "huzuan-kufuan": [["ء","و"]],
};
export function checkContrasts(aligned: Map<string,Span>) {
  const pair = (d: readonly number[], h: readonly number[]) => {
    const row = aligned.get(String(d))!;
    expect(row.hafs[0]!.ref).toEqual(h);
    return [form(row.duri[0]!.text),form(row.hafs[0]!.text)] as const;
  };
  for (const [id,n,a,i,b] of WORD_CONTRASTS) {
    const source = SELECTED_USUL.find(x=>x.id===id) ?? SELECTED_FARSH.find(x=>x.id===id);
    expect(source?.lines.length,id).toBeGreaterThan(0);
    const [d,h] = pair([n,a,i],[n,b,i]);
    const predicted = edits[id].reduce((word,[from,to])=>word.replace(from,to),d);
    expect(predicted,id).toBe(h);
    if (id === "sayyi-nominative") expect(d.endsWith("ءُ")).toBe(true);
    else expect(predicted,id).not.toBe(d);
  }
  for (const ref of SPELLING_ALIFS) {
    const [d,h] = pair(ref,ref);
    expect(d).not.toBe(h);
    expect(d.replace(/(ء[َِ])ا/u,"$1")).toBe(h);
  }
  for (const {duri,hafs} of REVIEWED_MOVING_HAMZAS) {
    const [d,h] = pair(duri,hafs);
    expect(d).toBe(h);
  }
}
