import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, HAMZA_FAMILY, HAMZAT_WASL, NOON, TEH, THAL, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { originalStopVowel } from "./stop-vowel.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { isMaddLetter, isSakin, tokenize, type TokenizedVerse, type Vowel, type Word } from "../../tokenizer.js";

/** The vowel heard immediately before a connecting hamzah. A final madd
 * drops in this junction, leaving its preceding vowel. Do not guess the
 * junction vowel after an unrelated final sākin. */
function precedingVowel(word: Word | undefined): Vowel | undefined {
  if (!word) return undefined;
  let i = word.letters.length - 1;
  const last = word.letters[i], before = word.letters[i - 1];
  if (last?.base === ALEF && before?.base === WAW && !last.vowel && !last.tanwin) i--;
  const letter = word.letters[i];
  if (!letter) return undefined;
  if (letter.tanwin) return "kasra";
  if (letter.vowel) return letter.vowel;
  if (isMaddLetter(word.letters, i) || letter.base === ALEF_MAKSURA) return word.letters[i - 1]?.vowel ?? undefined;
  return undefined;
}

/** Iʾti with its endings, īdhan and uʾtumina, which al-Wāfī names on 171–175
 * and 214–215. No word beginning with qaṭʿ has these letters and a sākin second. */
export function namedRootHamzaWasl(word: Word): boolean {
  const second = word.letters[1];
  return !!second && isSakin(second) && /^(?:ايت(?:نا|وني|وا|يا)?|ايذن|اوتمن)$/u.test(tanwinSkeleton(word));
}

/** Starting on iʾti/īdhān and uʾtumin: the sākin root hamzah is replaced
 * following waṣl hamzah and this resulting badal is restricted to qaṣr. */
export function waslIbdal(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const [alif, replacement, third, fourth] = word.letters;
    const fresh = (word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1;
    if (alif?.base !== ALEF || !replacement || ![YEH, WAW].includes(replacement.base) || !isSakin(replacement)) continue;
    const source = opts.alignedSourceWords?.[word.index]?.letters;
    const anchored = source?.[0]?.base === HAMZAT_WASL && !!source[1] && HAMZA_FAMILY.has(source[1].base) &&
      isSakin(source[1]) && !!third && source[2]?.base === third.base;
    // Without an aligned original, retain the existing conservative lexical
    // shape and flag its inference; an aligned non-match must not fall back.
    const named = namedRootHamzaWasl(word);
    const knownShape = named || third?.base === TEH || (third?.base === THAL && fourth?.base === NOON);
    if (!anchored && (source || !knownShape)) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    // Only a stop on the immediately following consonant can introduce
    // ʿāriḍ (176). The initial vowel of uʾtumina survives a stop on its nūn.
    const beforeStop = stopped && !fourth;
    const rawm = opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah);
    if (!fresh) {
      const previous = word.index > 0 ? verse.words[word.index - 1] : opts.precedingText ?
        tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1) : undefined;
      const vowel = precedingVowel(previous);
      // The word before is not supplied: its vowel decides between ā, ū and ī,
      // but the length is two counts in each case.
      if (!vowel && named && !previous && (!beforeStop || rawm)) out.push({ rule: "madd-tabii",
        name: { arabic: "المد الطبيعي", transliteration: "madd ṭabīʿī", english: "natural lengthening" }, range: [replacement.start, replacement.end],
        trigger: { letters: chars.slice(replacement.start, replacement.end).join(""), description: "natural lengthening" },
        derivation: "the sākin first radical becomes a long vowel of two counts; its quality follows the vowel of the word joined before it",
        citation: { text: "shatibiyyah", lines: [168, 214] }, waqfDependent: true, confidence: "certain", counts: 2 });
      if (!vowel) continue;
      const sound = vowel === "fatha" ? "alif" : vowel === "damma" ? "wāw" : "yāʾ";
      const trigger = chars.slice(replacement.start, replacement.end).join("");
      const name = { arabic: "إبدال الهمز الساكن", transliteration: "ibdāl al-hamz al-sākin", english: "substitution of a sākin hamzah" };
      const citation = { text: "shatibiyyah" as const, lines: [214] };
      const confidence = anchored || named ? "certain" as const : "flagged" as const;
      out.push({ rule: "ibdal-hamzah", name, range: [replacement.start, replacement.end], trigger: { letters: trigger, description: name.english },
        derivation: `in connection the connecting hamzah drops and the sākin first radical is replaced by ${sound} matching the preceding ${vowel}`,
        citation, waqfDependent: true, confidence });
      const madd = { arabic: "المد الطبيعي", transliteration: "madd ṭabīʿī", english: "natural lengthening" };
      if (!beforeStop || rawm) out.push({ rule: "madd-tabii", name: madd, range: [replacement.start, replacement.end], trigger: { letters: trigger, description: madd.english },
        derivation: `in connection the substituted ${sound} has its natural two-count length after the preceding ${vowel}`,
        citation: { text: "shatibiyyah", lines: [168, 214] }, waqfDependent: true, confidence, counts: 2 });
      continue;
    }
    const trigger = chars.slice(replacement.start, replacement.end).join("");
    const citation = { text: "shatibiyyah" as const, lines: [173, 174, 214] };
    const confidence = anchored || named ? "certain" as const : "flagged" as const;
    const name = { arabic: "إبدال همز البدء", transliteration: "ibdāl hamz al-badʾ", english: "hamzah substitution at a fresh start" };
    out.push({ rule: "ibdal-hamzah", name, range: [replacement.start, replacement.end], trigger: { letters: trigger, description: name.english },
      derivation: "after the connecting hamzah at a fresh start, the sākin root hamzah is replaced by the corresponding madd letter",
      citation, waqfDependent: true, confidence });
    const madd = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
    if (!beforeStop || rawm) out.push({ rule: "madd-badal", name: madd, range: [replacement.start, replacement.end], trigger: { letters: trigger, description: madd.english },
      derivation: "this badal after a newly pronounced hamzat al-waṣl is restricted to two counts",
      citation, waqfDependent: true, confidence, counts: 2, wajh: { selected: "2 ḥarakāt", options: ["2 ḥarakāt"] } });
  }
  return out;
}
