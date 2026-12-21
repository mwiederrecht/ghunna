import type { Annotation } from "../../annotation.js";
import { ALEF, NOON, TEH, THAL, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { isSakin, type TokenizedVerse } from "../../tokenizer.js";

/** Starting on iʾti/īdhān and uʾtumin: the sākin root hamzah is replaced
 * following waṣl hamzah and this resulting badal is restricted to qaṣr. */
export function waslIbdal(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const [alif, replacement, third, fourth] = word.letters;
    const fresh = (word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1;
    if (!fresh || alif?.base !== ALEF || !replacement || ![YEH, WAW].includes(replacement.base) || !isSakin(replacement) ||
        !(third?.base === TEH || (third?.base === THAL && fourth?.base === NOON))) continue;
    const trigger = chars.slice(replacement.start, replacement.end).join("");
    const citation = { text: "shatibiyyah" as const, lines: [173, 174, 214] };
    const name = { arabic: "إبدال همز البدء", transliteration: "ibdāl hamz al-badʾ", english: "hamzah substitution at a fresh start" };
    out.push({ rule: "ibdal-hamzah", name, range: [replacement.start, replacement.end], trigger: { letters: trigger, description: name.english },
      derivation: "after the connecting hamzah at a fresh start, the sākin root hamzah is replaced by the corresponding madd letter",
      citation, waqfDependent: true, confidence: "flagged" });
    const madd = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
    out.push({ rule: "madd-badal", name: madd, range: [replacement.start, replacement.end], trigger: { letters: trigger, description: madd.english },
      derivation: "this badal after a newly pronounced hamzat al-waṣl is restricted to two counts",
      citation, waqfDependent: true, confidence: "flagged", counts: 2, wajh: { selected: "2 ḥarakāt", options: ["2 ḥarakāt"] } });
  }
  return out;
}
