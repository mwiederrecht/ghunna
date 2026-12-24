import { RECITATION_RULE_META } from "../../rules/meta.js";
import type { Annotation } from "../../annotation.js";
import { ALEF, DAGGER_ALIF, HAMZA_FAMILY, LAM, WAW } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

export interface RestoredQatOnset {
  range: [number, number];
  vowel: "fatha" | "kasra" | "damma";
  confidence: "certain" | "flagged";
  lines: number[];
}

/** Evidence for the qaṭʿ onset that returns after stopping before this
 * word. The connected naql annotation is input evidence only: it must not
 * be emitted across the stop. Al-Wāfī on 226 describes the transfer. */
export function restoredQatOnset(word: Word, original: Word | undefined, before: Word | undefined,
  connectedNaql: Annotation | undefined): RestoredQatOnset | undefined {
  const initial=word.letters[0], source=original?.letters[0], last=before?.letters.at(-1), previous=before?.letters.at(-2);
  if (!initial || initial.base !== ALEF || initial.vowel || !source || !HAMZA_FAMILY.has(source.base) ||
      !source.vowel || !before || !last || !connectedNaql || connectedNaql.rule !== "naql" ||
      connectedNaql.range[0] >= word.start || connectedNaql.range[1] !== initial.end || !connectedNaql.citation.lines.includes(226)) return undefined;
  const tanwin=!!last.tanwin || last.base === ALEF && !!previous?.tanwin;
  // Some naql contexts have a specifically transmitted Warsh vowel that
  // differs from the aligned source; the naql pass cites those readings.
  const lines=connectedNaql.citation.lines;
  const namedVowel=lines.includes(791) || lines.includes(1020) ? "kasra" : lines.includes(735) ? "damma" : undefined;
  const vowel=namedVowel ?? (!tanwin && last.vowel ? last.vowel : source.vowel);
  return { range: [initial.start, initial.end], vowel, confidence: connectedNaql.confidence, lines: [...lines] };
}

/** Evidence for the verse-initial spellings in which the written alif has
 * no vowel. These forms distinguish ʾūlāʾika, passive ʾuḥilla/ʾudhina,
 * and the particle ʾidh without relying on printed outcome signs. */
export function restoredInitialQatOnset(word: Word, original?: Word): RestoredQatOnset | undefined {
  const initial=word.letters[0], second=word.letters[1], source=original?.letters[0], key=tanwinSkeleton(word);
  if (!initial || initial.base !== ALEF || initial.vowel || !second || !source || !HAMZA_FAMILY.has(source.base) ||
      !source.vowel || !original) return undefined;
  const sourceKey=tanwinSkeleton(original), sourceSecond=original.letters[1];
  const compressed=source.vowel === "fatha" && sourceKey === `ا${key}`;
  const ordinaryLong=compressed && sourceSecond?.base === ALEF &&
    (second.base === DAGGER_ALIF || key === "ال" && second.base === LAM && second.vowel === "fatha");
  const interrogative=compressed && second.base === DAGGER_ALIF && !!sourceSecond &&
    HAMZA_FAMILY.has(sourceSecond.base) && sourceSecond.vowel === "fatha";
  if (ordinaryLong || interrogative) return { range: [initial.start, initial.end], vowel: "fatha", confidence: "certain",
    lines: interrogative ? [183, 184] : [171, 172] };
  if (sourceKey !== key) return undefined;
  const ulaika=key === "اولاك" && source.vowel === "damma" && second.base === WAW && !second.vowel && !second.shadda;
  const passive=(key === "احل" || key === "اذن") && source.vowel === "damma" && second.vowel === "kasra";
  const idh=key === "اذ" && source.vowel === "kasra" && !second.vowel && !second.shadda;
  if (!ulaika && !passive && !idh) return undefined;
  return { range: [initial.start, initial.end], vowel: source.vowel, confidence: "certain", lines: key === "اذن" ? [226, 898, 899] : [226] };
}

/** An initial hamzah changed only because it met the hamzah before it. At a
 * fresh start it is sounded in full (212), with the vowel of the same word
 * in the aligned text. */
export function sourceQatOnset(word: Word, original: Word): RestoredQatOnset | undefined {
  const initial = word.letters[0], source = original.letters[0];
  if (initial?.base !== ALEF || initial.vowel || !source?.vowel || !HAMZA_FAMILY.has(source.base) ||
      tanwinSkeleton(word) !== tanwinSkeleton(original)) return undefined;
  return { range: [initial.start, initial.end], vowel: source.vowel, confidence: "certain", lines: [212] };
}

/** Public annotation for a restored initial qaṭʿ, separate from connected naql. */
export function qatOnsetAnnotation(evidence: RestoredQatOnset, text: string): Annotation {
  const meta = RECITATION_RULE_META["hamzat-qat"];
  return { rule: "hamzat-qat", name: meta.name, range: evidence.range,
    trigger: { letters: [...text].slice(...evidence.range).join(""), description: meta.name.english },
    derivation: `at a fresh start the original initial qaṭʿ hamzah is pronounced with ${evidence.vowel}`,
    citation: { text: "shatibiyyah", lines: evidence.lines }, waqfDependent: true,
    confidence: evidence.confidence, wajh: { selected: evidence.vowel, options: [evidence.vowel] } };
}
