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
    .replace(/[^ء-غف-يً-ّٰۥۦ]/gu,"").replace(/^(.)([َُِ]?)ّ/u,"$1$2");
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
    expect.soft(predicted,id).toBe(h);
    if (id === "sayyi-nominative") expect(d.endsWith("ءُ")).toBe(true);
    else expect.soft(predicted,id).not.toBe(d);
  }
  for (const ref of SPELLING_ALIFS) {
    const [d,h] = pair(ref,ref);
    expect(d).not.toBe(h);
    expect(d.replace(/(ء[َِ])ا/u,"$1")).toBe(h);
  }
  for (const {duri,hafs} of REVIEWED_MOVING_HAMZAS) {
    const [d,h] = pair(duri,hafs);
    expect.soft(d).toBe(h);
  }
}

// A conservative lower bound on explained print contrasts. Test a
// whole-word transformation for each class. Returning a pending pair
// is intentional even when another word in the verse has a citation.
// This inventory does not measure unprinted sound or inclination.
function contrastForm(s: string) {
  // Waṣl often follows a proclitic in the same token. Strip its
  // connecting sign only on the carrier. Preserve hamzat al-qatʿ.
  return form(s.replace(/ا[َُِ][۪۬۟]/gu,"ا").replace(/ا[۪۬]/gu,"ا")
    .replace(/[۪ۭ]/gu,"َ")).normalize("NFD");
}
export function* hafsDifferences(spans: Iterable<Span>) {
  const checked = new Set([
    ...WORD_CONTRASTS.map(([,n,a,i])=>String([n,a,i])),...SPELLING_ALIFS.map(String),
    ...REVIEWED_MOVING_HAMZAS.map(x=>String(x.duri)),
  ]);
  for (const span of spans) {
    const duri = span.duri.map(x=>x.ref), hafs = span.hafs.map(x=>x.ref);
    const [n,a,i] = duri[0]!;
    const d = contrastForm(span.duri.map(x=>x.text).join(""));
    const h = contrastForm(span.hafs.map(x=>x.text).join(""));
    if (d===h) continue;
    const stem = d.replace(/[^ء-غف-ي]/gu,"");
    let explanation: string | undefined;
    if (checked.has(String(duri[0]))) explanation="individually checked";
    else if (/^[وفل]ه[وي]$/u.test(stem) && d.replace("ه",stem.endsWith("و")?"هُ":"هِ")===h)
      explanation="449";
    else if (d.endsWith("هِمِ") && d.slice(0,-1)+"ُ"===h) explanation="113–115";
    else if (/رسل(?:نا|كم|هم)$/u.test(stem) && d.replace("سل","سُل")===h ||
             /سبلنا$/u.test(stem) && d.replace("بل","بُل")===h) explanation="616";
    else if (/[يت]حسب/u.test(stem) && d.replace("سِب","سَب")===h) explanation="538";
    else if (/^(?:[وف]?يءمر(?:كم|هم)|تءمرهم|ينصركم|يشعركم)$/u.test(stem) && d.replace(/ر(?=[كه])/u,"رُ")===h ||
             stem==="بارءكم" && d.replace("ءك","ءِك")===h) explanation="454–455";
    else if (/رءف$/u.test(stem) && d.replace("ءُف","ءُوف")===h) explanation="487";
    else if (n===72 && i===0 && a>=3 && a<=14 && d.replace("ءِ","ءَ")===h) explanation="1084";
    else if (/عذت|نبذتها|ءورثتم|لبثت|خذت/u.test(stem) && d.replace(/([ثذ]ت[َُِ]?)ّ/u,"$1")===h)
      explanation="279,282–283";
    let offset = 0;
    while (offset<d.length && d[offset]===h[offset]) offset++;
    let end = 0;
    while (end<Math.min(d.length,h.length)-offset && d.at(-1-end)===h.at(-1-end)) end++;
    const edit = d.slice(offset,d.length-end)+" → "+h.slice(offset,h.length-end);
    yield { duri, hafs, explanation, edit };
  }
}
