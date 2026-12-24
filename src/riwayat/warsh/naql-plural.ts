import type { Annotation } from "../../annotation.js";
import { ALEF, HAMZA_FAMILY, WAW } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, isSakin, tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { waslFormKey } from "../common/wasl-key.js";
import { NAQL_META } from "./naql.js";
import { QAT_NAQL_FINAL_FORMS, QAT_NAQL_FORMS } from "./qat-naql-lexicon.js";

/** Naql to final wāw al-līn before a qaṭʿ hamzah, e.g. khalaw ilā. The
 * Warsh text retains the initial alif's starting vowel in this spelling. */
export function pluralWawNaql(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  const pairs: { before: Word; after: Word; external: boolean }[] = [];
  if (opts.precedingText && !opts.startFresh && verse.words[0]) {
    const before = tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1);
    if (before) pairs.push({ before, after: verse.words[0], external: true });
  }
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt !== i) pairs.push({ before: verse.words[i]!, after: verse.words[i + 1]!, external: false });
  }
  for (const { before, after, external } of pairs) {
    const seat = before.letters.at(-1), waw = before.letters.at(-2), preceding = before.letters.at(-3), alif = after.letters[0];
    if (!seat || seat.base !== ALEF || !isSakin(seat) || !waw || waw.base !== WAW || !waw.vowel ||
        preceding?.vowel !== "fatha" || !alif || alif.base !== ALEF || alif.vowel !== waw.vowel) continue;
    const nextKey = tanwinSkeleton(after), previousKey = tanwinSkeleton(before);
    const firstPersonAtlu = previousKey === "تعالوا" && nextKey === "اتل";
    if (!firstPersonAtlu && !QAT_NAQL_FORMS.has(waslFormKey(after)) && !QAT_NAQL_FINAL_FORMS.has(waslFormKey(after, true))) continue;
    const originalBefore=!external?opts.alignedSourceWords?.[before.index]:undefined;
    const originalAfter=!external?opts.alignedSourceWords?.[after.index]:undefined;
    const originalSeat=originalBefore?.letters.at(-1),originalWaw=originalBefore?.letters.at(-2),originalHamza=originalAfter?.letters[0];
    const sourceConfirmed=!!originalBefore&&originalSeat?.base===ALEF&&originalWaw?.base===WAW&&isSakin(originalWaw)&&
      !isMaddLetter(originalBefore.letters,originalBefore.letters.length-2)&&!!originalHamza&&
      HAMZA_FAMILY.has(originalHamza.base)&&originalHamza.vowel===waw.vowel;
    const certain = sourceConfirmed || nextKey === "الي" && ["خلوا", "تعالوا", "يروا"].includes(previousKey);
    const start = external ? alif.start : waw.start;
    const trigger = chars.slice(start, alif.end).join("");
    const confidence = certain ? "certain" : "flagged";
    out.push({ rule: "naql", name: NAQL_META.name, range: [start, alif.end],
      trigger: { letters: trigger, description: NAQL_META.name.english },
      derivation: "the initial qaṭʿ-hamzah vowel transfers to the preceding sākin wāw al-līn; the initial hamzah is omitted in continuation",
      citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence });
    const meta = RULE_META.silent;
    out.push({ rule: "silent", name: meta.name, range: [alif.start, alif.end],
      trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: meta.name.english },
      derivation: "this initial hamzah is omitted after naql to a preceding wāw al-līn; its written vowel also permits a fresh start",
      citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence });
  }
  return out;
}
