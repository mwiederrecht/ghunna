import type { RiwayahParams } from "../../riwayah.js";
import type { Annotation } from "../../annotation.js";
import type { Reading } from "./phonology.js";
import { isJalalahLam } from "./article.js";
import { emitRule, nextConsonant } from "./reading-rules.js";

/** The word's preceding short vowel governs the Name's lām, unless a stop
 * starts a new utterance. Unknown preceding context defaults to a fresh start. */
export function jalalahRules(reading: Reading, params?: Pick<RiwayahParams, "jalalahAfterImala">): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || !isJalalahLam(reading, index)) return;
    const heh = nextConsonant(reading, index);
    if (!heh) return;
    let start = item.origin.range[0], vowel: "fatha" | "damma" | "kasra" | undefined;
    let foundSource = false, unknownContext = false, inclined = false;
    for (let i = index - 1; i >= 0; i--) {
      const prev = reading.items[i]!;
      if (prev.kind === "word-boundary") { if (prev.stop) break; continue; }
      if (prev.kind === "verse-boundary") break;
      if (!("origin" in prev)) continue;
      if (prev.kind === "unresolved") { unknownContext = true; break; }
      if (!foundSource && prev.origin.word === item.origin.word && prev.origin.letter === item.origin.letter - 1) {
        start = prev.origin.range[0]; foundSource = true;
      }
      if (prev.kind === "vowel" && prev.length === "short") { vowel = prev.vowel; inclined = prev.quality === "imala"; break; }
      if (prev.kind === "tanwin") { vowel = prev.linkingVowel ?? (prev.vowel === "kasr" ? "kasra" : prev.vowel === "damm" ? "damma" : "fatha"); break; }
      if (prev.kind === "consonant") break;
    }
    if (!vowel && item.origin.word === 0 && reading.preceding) {
      for (let i = reading.preceding.items.length - 1; i >= 0; i--) {
        const prev = reading.preceding.items[i]!;
        if (prev.kind === "word-boundary") { if (prev.stop || reading.preceding.saktAfterWord?.has(prev.afterWord)) break; continue; }
        if (prev.kind === "verse-boundary" || prev.kind === "omitted") continue;
        if (prev.kind === "vowel") { vowel = prev.vowel; inclined = prev.quality === "imala"; break; }
        if (prev.kind === "tanwin") { vowel = prev.linkingVowel ?? (prev.vowel === "kasr" ? "kasra" : prev.vowel === "damm" ? "damma" : "fatha"); break; }
        if (prev.kind === "unresolved") { unknownContext = true; break; }
        if (prev.kind === "consonant" || prev.kind === "hamzah") break;
      }
    }
    if (unknownContext) return;
    // The source span includes the preceding written lām even if it is silent.
    const origin = { ...item.origin, range: [start, heh.sound.origin.range[1]] as const };
    // After an inclined rāʾ whose alif drops (narā llāha) both weights are
    // transmitted: the vowel is no kasrah, and it leans to one (335–336).
    if (inclined) {
      const weight = params?.jalalahAfterImala ?? "tafkhim";
      out.push({ ...emitRule(reading, weight === "tarqiq" ? "lam-jalalah-tarqiq" : "lam-jalalah-tafkhim", origin, heh.sound.origin.range[1]),
        derivation: weight === "tarqiq" ? "the lām of the Name is light here because the vowel before it is inclined" : "the lām of the Name stays heavy here: the vowel before it is an inclined fatḥah and no kasrah",
        otherCitations: [{ text: "shatibiyyah", lines: [335, 336] }], waqfDependent: true, wajh: { selected: weight, options: ["tafkhim", "tarqiq"] } });
      return;
    }
    out.push(emitRule(reading, vowel === "kasra" ? "lam-jalalah-tarqiq" : "lam-jalalah-tafkhim", origin, heh.sound.origin.range[1]));
  });
  return out;
}
