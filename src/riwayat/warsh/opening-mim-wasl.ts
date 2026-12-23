import type { Annotation } from "../../annotation.js";
import { MEEM } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { openingWords } from "./fawatih.js";

/** Al-Wāfī on 177–178: in Āl ʿImrān the final mīm of the
 * letter-name acquires fatḥ to separate two sukūns before Allāh. */
export function openingMimBeforeAllah(verse: TokenizedVerse, opts: AnnotateOptions, annotations: Annotation[]): Annotation[] {
  if (opts.verseRef?.surah !== 3 || opts.verseRef.ayah !== 1) return annotations;
  const opening = openingWords(verse, opts).at(-1);
  const mim = opening?.letters.at(-1);
  const next = opening && verse.words[opening.index + 1];
  if (!opening || mim?.base !== MEEM || !next || tanwinSkeleton(next) !== "الله" || opts.stopAt === opening.index) return annotations;
  return annotations.map(a => a.rule === "madd-lazim-harfi-mukhaffaf" && a.range[0] === mim.start && a.range[1] === mim.end ? {
    ...a, waqfDependent: true,
    derivation: "the final mīm of the opening letter-name takes fatḥ to separate two sukūns before Allāh; six or two counts are transmitted",
    citation: { text: "shatibiyyah" as const, lines: [176, 177, 178] },
    wajh: { selected: "6 ḥarakāt", options: ["6 ḥarakāt", "2 ḥarakāt"] },
  } : a);
}
