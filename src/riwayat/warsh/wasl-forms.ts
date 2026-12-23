import { ALEF_MAKSURA, BEH, DAGGER_ALIF, JEEM, MEEM, NOON, REH, SEEN, TEH, THAL, WAW, YEH } from "../../chars.js";
import { isSakin, type Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Weak-final plural imperatives have an incidental ḍammah before the
 * plural wāw; the underlying vowel on the third letter is kasrah (Wāfī 495–498). */
export function weakPluralWasl(word: Word): boolean {
  const key = tanwinSkeleton(word);
  if (/^ا(?:مش|قض|بن|مض|تق)و/u.test(key)) return true;
  const [, replacement, third, plural] = word.letters;
  return replacement?.base === YEH && !replacement.vowel && !replacement.tanwin && !replacement.shadda && third?.base === TEH &&
    third.vowel === "damma" && plural?.base === WAW;
}

/** In a passive form such as uttubiʿū, the doubled second written
 * consonant represents the second and third sounds; its ḍammah is original. */
export function passiveWaslDamma(word: Word): boolean {
  const second = word.letters[1];
  return !!second && second.shadda && second.vowel === "damma";
}

/** Narrow verbal/noun patterns excluded by the collision-free general
 * lexicons. Contextual inference is flagged by the caller. */
export function additionalWaslForm(word: Word, previous?: Word, next?: Word): number[] | null {
  const l = word.letters, first = l[0], second = l[1], third = l[2];
  const skeleton = tanwinSkeleton(word);
  if (!first?.vowel || !second || !third) return null;
  // iftarā and its suffixed forms: a long final alif distinguishes them
  // from the yāʾ of the present-tense homograph.
  if ((first.vowel === "kasra" || (previous && tanwinSkeleton(previous).endsWith("يقولون"))) && skeleton.startsWith("افتري") &&
      l.some((x, i) => x.base === ALEF_MAKSURA || x.base === YEH && l[i + 1]?.base === DAGGER_ALIF)) return [];
  // Imperative ijʿal, with an unvocalized final lām; moving ajʿalu remains
  // ambiguous and is deliberately excluded.
  if (skeleton === "اجعل" && isSakin(l.at(-1)!)) return [];
  if (skeleton === "انظر" && previous && ["ثم", "ولكن"].includes(tanwinSkeleton(previous))) return [];
  if (skeleton === "اتل" && next && tanwinSkeleton(next) === "ما" && (!previous || tanwinSkeleton(previous) !== "لم")) return [];
  // Imperatives of ityān: connecting alif, replacement yāʾ, then tāʾ.
  if ([YEH, WAW].includes(second.base) && isSakin(second) && (third.base === TEH || (third.base === THAL && l[3]?.base === NOON))) return [];
  // Nāfiʿ reads isri with connecting hamzah in the five cited occurrences.
  if (skeleton === "اسر" && second.base === SEEN && l.at(-1)?.base === REH) return [765];
  // Past ittakhaḏtum, identifiable by its second-person plural ending.
  if (/^اتخذتم(?:ه)?$/u.test(skeleton) && second.base === TEH && second.shadda) return [];
  // Imperative idhhab has a final junction vowel here; the first-person
  // qaṭʿ homograph is excluded when that final consonant bears ḍammah.
  if (skeleton === "اذهب" && second.base === THAL && l.at(-1)?.base === BEH && l.at(-1)?.vowel !== "damma") return [];
  // istādhana and istāʾjara: source long-alif seat and the distinguishing
  // internal vowel or the imperative/past sukūn of rāʾ.
  if (second.base === SEEN && third.base === TEH && l[3]?.base === DAGGER_ALIF &&
      ((l[4]?.base === THAL && l[4].vowel === "fatha") ||
       (l[4]?.base === JEEM && l[5]?.base === REH && isSakin(l[5])))) return [];
  // The two lexical forms of ithnān and ithnatayn omit the long-alif seat
  // in some KFGQPC spellings.
  return /^(?:اثنن|اثنين|اثنتين|اثنتن)$/u.test(skeleton) ? [] : null;
}
