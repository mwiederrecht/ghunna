import type { Annotation } from "../../annotation.js";
import { ALEF, DAGGER_ALIF, HAMZA_FAMILY, HEH, REH, SMALL_WAW, SMALL_YEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { originalStopVowel, unrestrictedHaBeforeSound } from "./stop-vowel.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { openingWords } from "./fawatih.js";

/** Confirm a stop-induced madd already emitted for an aligned naql-badal
 * form. The two texts must independently agree on the final consonant and
 * its vowel; the source also spells the hamzah and following long alif. */
export function confirmNaqlArid(verse: TokenizedVerse, opts: AnnotateOptions, existing: Annotation[]): void {
  for (const word of verse.words) {
    const [initial, madd, last] = word.letters;
    const source = opts.alignedSourceWords?.[word.index]?.letters;
    const sameLong = madd?.base === DAGGER_ALIF ? source?.[1]?.base === ALEF : madd?.base === WAW && source?.[1]?.base === WAW;
    if (word.letters.length !== 3 || source?.length !== 3 || initial?.base !== ALEF || !madd || !sameLong ||
        !last || !source[0] || !HAMZA_FAMILY.has(source[0].base) || !isMaddLetter(source, 1) || source[2]?.base !== last.base ||
        source[2].vowel !== last.vowel || source[2].tanwin !== last.tanwin ||
        !existing.some(a => a.rule === "silent" && a.confidence === "certain" && a.range[0] === initial.start)) continue;
    for (const a of existing) if (a.rule === "madd-arid-lissukun" && a.confidence === "flagged" &&
      a.range[0] === madd.start && a.range[1] === last.end) {
      a.confidence = "certain";
      a.derivation = "the aligned original confirms the long vowel and the final vocalized consonant, which becomes sākin at a stop";
    }
  }
}

/** Stop-induced sukūn after a written madd letter. */
export function aridMadd(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  const count = opts.riwayah?.maddArid ?? 6;
  const chars = [...verse.text], out: Annotation[] = [];
  const opening = new Set(openingWords(verse, opts).map(w => w.index));
  for (const word of verse.words) {
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if ((!stopped && !both) || opening.has(word.index)) continue;
    const writtenLast = word.letters.at(-1), before = word.letters.at(-2);
    const deletedYa = writtenLast?.base === SMALL_YEH && existing.some((a) => a.rule === "ya-zaidah" && a.range[0] === writtenLast.start && a.wajh?.selected === "hadhf");
    const suffix = deletedYa || (writtenLast && [SMALL_WAW, SMALL_YEH].includes(writtenLast.base) && before?.base === HEH);
    const lastIndex = word.letters.length - (suffix ? 2 : 1);
    const last = word.letters[lastIndex], madd = word.letters[lastIndex - 1];
    const index = lastIndex - 1;
    const beforeMadd = word.letters[index - 1];
    const inclinedAlif = madd && existing.some((a) =>
      (a.rule === "taqlil" || a.rule === "fath-ra" || a.rule === "dhawat-al-ya") &&
      a.range[0] <= madd.start && a.range[1] >= madd.end);
    // In raʾāhu the inclination annotation covers the hamzah just before
    // the alif, rather than the alif itself. Its written kasrah expresses
    // the inclined sound, not a different vowel before the alif.
    const inclinedAfterHamza = madd?.base === ALEF && !!beforeMadd && HAMZA_FAMILY.has(beforeMadd.base) &&
      word.letters[index - 2]?.base === REH && existing.some(a => a.rule === "taqlil" &&
        a.range[0] <= beforeMadd.start && a.range[1] >= beforeMadd.end);
    // In la-ātin the written hamzah carries an implicit alif. Confirm it
    // against the independent spelling, or the named Qurʾānic context.
    const source = opts.alignedSourceWords?.[word.index]?.letters;
    const sourceAlif = !!last && !!madd && !!source && source.length === word.letters.length + 1 &&
      HAMZA_FAMILY.has(madd.base) && !!source[index] && HAMZA_FAMILY.has(source[index]!.base) &&
      source[index]?.vowel === "fatha" && source[index + 1]?.base === ALEF && source[index + 2]?.base === last.base &&
      source.slice(0, index).every((letter, i) => letter.base === word.letters[i]?.base);
    const previous = verse.words[word.index - 1];
    const namedLat = !!madd && HAMZA_FAMILY.has(madd.base) && tanwinSkeleton(word) === "لات" &&
      !!previous && tanwinSkeleton(previous) === "توعدون";
    const implicitAlif = sourceAlif || namedLat;
    // Nāfiʿ's plural nabīʾīn/nabīʾūn has a long vowel after its hamzah;
    // in this spelling that vowel can be a small yāʾ or wāw. Wāfī on
    // 458–459 identifies the hamzah in this word independently of signs.
    const nabiPlural = /^(?:و|ف|ب|ل)?(?:ال)?نبيان$/u.test(tanwinSkeleton(word));
    const nabiHamzaMadd = nabiPlural && !!beforeMadd && HAMZA_FAMILY.has(beforeMadd.base) &&
      (madd?.base === SMALL_YEH && beforeMadd.vowel === "kasra" || madd?.base === SMALL_WAW && beforeMadd.vowel === "damma");
    const lexicalSmall = madd && (madd.base === SMALL_WAW && beforeMadd?.base === WAW && beforeMadd.vowel === "damma" ||
      madd.base === SMALL_YEH && beforeMadd?.base === YEH && beforeMadd.vowel === "kasra" || nabiHamzaMadd);
    const substitutedMadd = !!madd && existing.some(a => a.rule === "ibdal-hamzah" && a.range[0] === madd.start && a.range[1] === madd.end);
    // A moving letter is never the madd letter, even where an inclination
    // (ḥimārika) or a substitution (fal-yuwaddi) also covers it.
    const validMadd = !!madd && !madd.vowel && !madd.shadda && madd.base !== REH && (![SMALL_WAW, SMALL_YEH].includes(madd.base) || !!lexicalSmall) &&
      (isMaddLetter(word.letters, index) || !!inclinedAlif || !!inclinedAfterHamza || implicitAlif || substitutedMadd);
    const nextWord = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 && opts.followingText ?
      tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
    const contextualHa = unrestrictedHaBeforeSound(word, nextWord);
    if (opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah, deletedYa, nextWord)) {
      if ((deletedYa || contextualHa) && last && madd && validMadd && !existing.some(a => a.rule.startsWith("madd-") &&
        a.range[0] <= madd.start && madd.start < a.range[1])) {
        const meta = RULE_META["madd-tabii"];
        out.push({ rule: "madd-tabii", name: meta.name, range: [madd.start, madd.end],
          trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: meta.name.english },
          derivation: "with rawm the original final vowel remains audible, so this long vowel has its ordinary two counts",
          citation: { text: "shatibiyyah", lines: [168, 176, 368, 370] }, waqfDependent: true, confidence: "certain", counts: 2,
          ...(both ? { appliesIn: "waqf" as const } : {}) });
      }
      continue;
    }
    // A naql annotation covering this seat establishes that it is the
    // omitted hamzah itself, not a madd alif (e.g. al-akhi, Wāfī on 226).
    const originalLongAfterNaql = !!last && !!madd &&
      (madd.base === DAGGER_ALIF && tanwinSkeleton(word) === "الن" ||
       !!source && [ALEF, DAGGER_ALIF].includes(madd.base) && !!source[index] && HAMZA_FAMILY.has(source[index]!.base) &&
       !!source[index + 1] && [ALEF, DAGGER_ALIF].includes(source[index + 1]!.base) && source[index + 2]?.base === last.base);
    const sourceShortHamza = !!source && !!last && madd?.base === ALEF &&
      !!source[index] && HAMZA_FAMILY.has(source[index]!.base) && source[index + 1]?.base === last.base &&
      source[index]!.vowel === beforeMadd?.vowel;
    const removedByNaql = !!madd && !substitutedMadd && !originalLongAfterNaql && (sourceShortHamza || existing.some(a =>
      a.rule === "naql" && a.confidence === "certain" && a.range[0] <= madd.start && a.range[1] >= madd.end));
    if (!last || !madd || !validMadd || removedByNaql ||
        (!last.vowel && !last.tanwin) || (last.tanwin === "fath" && last.base !== TEH_MARBUTA) ||
        existing.some((a) => (a.rule === "madd-arid-lissukun" || a.rule === "madd-muttasil" ||
          a.rule.startsWith("madd-lazim-") || a.rule === "hamzatayn-kalima") && a.range[0] <= madd.start && madd.start < a.range[1])) continue;
    const meta = RULE_META["madd-arid-lissukun"];
    out.push({ rule: "madd-arid-lissukun", name: meta.name, range: [madd.start, last.end],
      trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: meta.name.english },
      derivation: implicitAlif ? "the original long alif after hamzah is implicit in this spelling, and the final consonant becomes sākin at the stop" :
        "the final vocalized consonant becomes sākin at a stop after a madd letter; two, four and six counts are transmitted",
      citation: { text: "shatibiyyah", lines: implicitAlif ? [171, 172, 176] : nabiHamzaMadd ? [171, 172, 176, 458, 459] : [176] }, waqfDependent: true, confidence: "certain", counts: count,
      wajh: { selected: `${count} ḥarakāt`, options: ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] },
      ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  return out;
}
