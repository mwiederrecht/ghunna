import type { Annotation } from "../../annotation.js";
import { ALEF, HAMZA_FAMILY, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { isSakin, tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";
import { waslFormKey } from "../common/wasl-key.js";
import { CROSS_HAMZA_FORMS } from "./cross-hamza-lexicon.js";
import { CROSS_HAMZA_SKELETONS } from "./cross-hamza-skeleton-lexicon.js";
import { CROSS_HAMZA_CONTEXTS } from "./cross-hamza-context-lexicon.js";
import { CROSS_HAMZA_TRIGRAMS } from "./cross-hamza-trigram-lexicon.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Two adjacent qaṭʿ hamzahs in different words, where an independent
 * vocalized word-form list establishes the second hamzah's original vowel. */
export function crossHamza(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const selectedSame = opts.riwayah?.doubleHamzaWords;
  const selectedDammKasr = opts.riwayah?.differentHamzaDammKasr ?? "tashil";
  if (selectedSame !== undefined && selectedSame !== "ibdal" && selectedSame !== "tashil") throw new RangeError("doubleHamzaWords must be ibdal or tashil");
  if (selectedDammKasr !== "ibdal" && selectedDammKasr !== "tashil") throw new RangeError("differentHamzaDammKasr must be ibdal or tashil");
  const chars = [...verse.text], out: Annotation[] = [];
  const pairs: Array<{ word: Word; next: Word; afterNext?: Word; external: boolean }> = [];
  if (opts.precedingText && !opts.startFresh && verse.words[0]) {
    const previous = tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1);
    if (previous) pairs.push({ word: previous, next: verse.words[0], ...(verse.words[1] ? { afterNext: verse.words[1] } : {}), external: true });
  }
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt !== i) pairs.push({ word: verse.words[i]!, next: verse.words[i + 1]!, ...(verse.words[i + 2] ? { afterNext: verse.words[i + 2] } : {}), external: false });
  }
  for (const { word, next, afterNext, external } of pairs) {
    const last = word.letters.at(-1), prior = word.letters.at(-2);
    const first = last?.base === ALEF && isSakin(last) && prior && HAMZA_FAMILY.has(prior.base) ? prior : last;
    const second = next.letters[0], after = next.letters[1];
    if (!first || !second || !after || !HAMZA_FAMILY.has(first.base) || !first.vowel || second.base !== ALEF) continue;
    const vowel = CROSS_HAMZA_FORMS.get(waslFormKey(next)) ?? (second.vowel && CROSS_HAMZA_SKELETONS.has(tanwinSkeleton(next)) ? second.vowel : undefined) ??
      (afterNext ? CROSS_HAMZA_CONTEXTS.get(`${tanwinSkeleton(next)}|${tanwinSkeleton(afterNext)}`) ??
        CROSS_HAMZA_TRIGRAMS.get(`${tanwinSkeleton(word)}|${tanwinSkeleton(next)}|${tanwinSkeleton(afterNext)}`) : undefined);
    if (!vowel || (second.vowel && second.vowel !== vowel)) continue;
    const same = first.vowel === vowel;
    const dammKasr = first.vowel === "damma" && vowel === "kasra";
    let selected: string, options: string[], counts: number | undefined;
    if (same) {
      selected = selectedSame ?? (second.vowel ? "tashil" : "ibdal");
      options = ["ibdal", "tashil"];
      // In awliyāʾu ulāʾika the original long wāw follows the hamzah;
      // al-Wāfī treats the resulting vowel as short, not as a new lāzim.
      const originalMadd = isSakin(after) && ((vowel === "damma" && after.base === WAW) || (vowel === "kasra" && after.base === YEH));
      if (selected === "ibdal") counts = !originalMadd && (after.shadda || isSakin(after)) ? 6 : 2;
    } else if (dammKasr) {
      selected = selectedDammKasr === "ibdal" ? "ibdal-waw" : "tashil";
      options = ["tashil", "ibdal-waw"];
    } else if (first.vowel === "fatha" && (vowel === "kasra" || vowel === "damma")) {
      selected = "tashil"; options = ["tashil"];
    } else if (vowel === "fatha" && (first.vowel === "damma" || first.vowel === "kasra")) {
      selected = first.vowel === "damma" ? "ibdal-waw" : "ibdal-ya"; options = [selected];
    } else continue;
    const name = { arabic: "الهمزتان من كلمتين", transliteration: "hamzatān min kalimatayn", english: "two hamzahs across words" };
    const start = external ? second.start : first.start;
    out.push({ rule: "hamzatayn-kalimatayn", name, range: [start, second.end],
      trigger: { letters: chars.slice(start, second.end).join(""), description: name.english },
      derivation: `the independently identified second qaṭʿ hamzah has ${vowel} after ${first.vowel}${external ? " in the supplied preceding verse" : ""}; the selected connected reading is ${selected}`,
      citation: { text: "shatibiyyah", lines: same ? [206, 207, 212] : [209, 210, 211, 212] },
      waqfDependent: true, confidence: "flagged", ...(counts ? { counts } : {}), wajh: { selected, options } });
  }
  return out;
}
