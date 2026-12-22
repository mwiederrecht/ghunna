import type { Annotation } from "../../annotation.js";
import { ALEF, HAMZA_FAMILY, HEH, SMALL_WAW, SMALL_YEH, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, isSakin, tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { originalStopVowel } from "./stop-vowel.js";

/** Conservative natural-madd cases whose stronger causes are already absent. */
export function naturalMadd(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  const nextText = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }) : undefined;
  for (const word of verse.words) for (let i = 0; i < word.letters.length; i++) {
    const madd = word.letters[i]!, previous = word.letters[i - 1], next = word.letters[i + 1];
    const yuhyi = madd.base === SMALL_YEH && previous?.base === YEH && previous.vowel === "kasra" &&
      word.letters[0]?.base === YEH && word.letters[0]?.vowel === "damma" && i === word.letters.length - 1;
    if (([SMALL_WAW, SMALL_YEH].includes(madd.base) && !yuhyi) || !isMaddLetter(word.letters, i) ||
        existing.some(a => (a.rule === "hamzat-wasl" || a.rule === "silent" || a.rule === "naql") && a.range[0] <= madd.start && madd.start < a.range[1]) ||
        (previous && HAMZA_FAMILY.has(previous.base)) ||
        existing.some((a) => (a.rule.startsWith("madd-") || a.rule === "hamzatayn-kalima") &&
          !(a.rule === "madd-arid-lissukun" && a.appliesIn === "waqf") && a.range[0] <= madd.start && madd.start < a.range[1])) continue;
    if (word.letters.every((l) => !l.vowel && !l.tanwin && !l.shadda && !l.sukun)) continue;
    const pluralSeat = next?.base === ALEF && i + 1 === word.letters.length - 1 && madd.base === 0x0648 && previous?.vowel === "damma";
    const tanwinSeat = afterTanwinSeat(word.letters, i, existing);
    const inclinedNext = !!next && existing.some(a => ["dhawat-al-ya", "taqlil", "fath-ra"].includes(a.rule) && a.range[0] <= next.start && a.range[1] > next.end);
    if (next && !pluralSeat && !tanwinSeat && (next.shadda || isSakin(next) && !inclinedNext || HAMZA_FAMILY.has(next.base))) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    const rawm = opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah) !== null;
    const afterNext = word.letters[i + 2];
    const deletedYa = afterNext?.base === SMALL_YEH && existing.some((a) => a.rule === "ya-zaidah" && a.range[0] === afterNext.start && a.wajh?.selected === "hadhf");
    const nextIsLast = next && (i + 1 === word.letters.length - 1 || (deletedYa && i + 2 === word.letters.length - 1) ||
      (next.base === HEH && i + 2 === word.letters.length - 1 && !!afterNext && [SMALL_WAW, SMALL_YEH].includes(afterNext.base))) && next.tanwin !== "fath";
    if (nextIsLast && stopped && !rawm) continue; // stop-induced sukūn has a stronger rule
    if (!next && !stopped) {
      const following = verse.words[word.index + 1]?.letters[0] ?? (word.index === verse.words.length - 1 ? nextText?.words[0]?.letters[0] : undefined);
      if (!following || following.base === ALEF || HAMZA_FAMILY.has(following.base)) continue;
    }
    const meta = RULE_META["madd-tabii"];
    out.push({ rule: "madd-tabii", name: meta.name, range: [madd.start, madd.end],
      trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: meta.name.english },
      derivation: "this written madd letter has no identified hamzah or sukūn cause in the covered context → two counts",
      citation: { text: "shatibiyyah", lines: [168] }, otherCitations: [{ text: "tuhfah", lines: [35, 36, 37, 39, 40] }],
      waqfDependent: !!nextIsLast, confidence: "certain", counts: 2,
      ...(both && nextIsLast && !rawm ? { appliesIn: "wasl" as const } : {}) });
  }
  return out;
}

/** A tanwīn-fatḥ seat belongs to the final consonant, not to its preceding madd. */
function afterTanwinSeat(letters: readonly import("../../tokenizer.js").Letter[], index: number, annotations: readonly Annotation[]): boolean {
  const consonant = letters[index + 1], seat = letters[index + 2];
  return !!consonant && !!seat && index + 2 === letters.length - 1 && seat.base === ALEF &&
    (seat.tanwin === "fath" || seat.vowel === "fatha" && annotations.some(a => a.rule === "iqlab" && a.range[0] === seat.start));
}
