import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, isSakin, tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { openingWords } from "./fawatih.js";
import { HA_SAKT_SOURCE, haSaktChoices } from "./ha-sakt.js";

/** Identical letters, plus the two transmitted māliyah–halaka junctions. */
export function identicalConsonants(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  const { mali: selected } = haSaktChoices(opts.riwayah);
  const chars = [...verse.text], out: Annotation[] = [], opening = new Set(openingWords(verse, opts).map((w) => w.index));
  const following = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined;
  for (const word of verse.words) for (let i = 0; i < word.letters.length; i++) {
    if (opening.has(word.index)) continue;
    const first = word.letters[i]!, internal = word.letters[i + 1], finalWord = word.index === verse.words.length - 1;
    const atBoundary = !internal;
    if (atBoundary && (opts.stopAt === word.index || (finalWord && opts.mode === "stop"))) continue;
    const nextWord = atBoundary ? verse.words[word.index + 1] ?? (finalWord ? following : undefined) : undefined;
    const next = internal ?? nextWord?.letters[0];
    // In ʿaṣaw wa-kānū and related forms the written final alif is silent;
    // the preceding wāw is līn, not a long wāw, and merges into next wāw.
    const waw = word.letters[i - 1], beforeWaw = word.letters[i - 2];
    if (atBoundary && first.base === ALEF && next?.base === WAW && waw?.base === WAW &&
        isSakin(waw) && beforeWaw?.vowel === "fatha") {
      const meta = RULE_META["idgham-mithlayn"];
      out.push({ rule: "idgham-mithlayn", name: meta.name, range: [waw.start, finalWord ? waw.end : next.end],
        trigger: { letters: chars.slice(waw.start, waw.end).join(""), description: meta.name.english },
        derivation: "a word-final sākin wāw al-līn merges into the following wāw; the written final alif is silent",
        citation: { text: "shatibiyyah", lines: [276] }, waqfDependent: true, confidence: "certain",
        ...(finalWord && opts.mode === "both" ? { appliesIn: "wasl" as const } : {}) });
      continue;
    }
    // Article lām before lexical lām belongs to the sun-lām pass.
    if (first.base === LAM && internal?.base === LAM && internal.shadda &&
        (word.letters[i - 1]?.base === ALEF || (i === 1 && word.letters[0]?.base === LAM && word.letters[0]?.vowel === "kasra"))) continue;
    // The doubled article/root lām of the divine name belongs to the
    // jalālah pass, as in the original engine's annotation convention.
    if (first.base === 0x0644 && internal?.base === 0x0644 && internal.shadda &&
        word.letters[i + 2]?.base === HEH && /^(?:و|ف|ب|ك|ل)?(?:الله|لله)$/u.test(tanwinSkeleton(word))) continue;
    if (!next || first.base !== next.base || [ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, MEEM, NOON].includes(first.base) || HAMZA_FAMILY.has(first.base)) continue;
    const both = atBoundary && finalWord && opts.mode === "both" && opts.stopAt !== word.index;
    const external = atBoundary && finalWord;
    const maliyah = atBoundary && first.base === HEH && tanwinSkeleton(word) === "ماليه" && nextWord && tanwinSkeleton(nextWord) === "هلك";
    if (maliyah) {
      const name = selected === "sakt" ? { arabic: "السكت على هاء السكت", transliteration: "sakt ʿalā hāʾ al-sakt", english: "breathless pause on hāʾ" } : RULE_META["idgham-mithlayn"].name;
      out.push({ rule: selected === "sakt" ? "sakt" : "idgham-mithlayn", name, range: [first.start, external ? first.end : next.end],
        trigger: { letters: chars.slice(first.start, first.end).join(""), description: name.english },
        derivation: selected === "sakt" ? "at māliyah halaka, make a breathless pause and pronounce the first hāʾ clearly" :
          "at māliyah halaka, merge the first hāʾ into the second hāʾ",
        citation: { text: "shatibiyyah", lines: [276] }, waqfDependent: true, confidence: "certain",
        wajh: { selected, options: selected === "sakt" ? ["sakt", "idgham (with kitābiyah naql)"] : ["idgham", "sakt (with kitābiyah sukūn)"] },
        tahrirat: HA_SAKT_SOURCE, ...(both ? { appliesIn: "wasl" as const } : {}) });
      continue;
    }
    if (!isSakin(first) || isMaddLetter(word.letters, i)) continue;
    // In bi-ayyikum/bi-ayyid, the first written yāʾ is either an extra
    // spelling seat or the hamzah seat, not a sākin consonant (Nashr I:457).
    if (first.base === YEH && i === 2 && word.letters[0]?.base === BEH &&
        word.letters[1]?.base === ALEF_HAMZA_ABOVE && next?.base === YEH &&
        ["باييكم", "باييد"].includes(tanwinSkeleton(word))) continue;
    const preceding = word.letters[i - 1];
    if ((first.base === WAW && preceding?.vowel === "damma") || (first.base === YEH && preceding?.vowel === "kasra")) continue;
    if (first.base === YEH && tanwinSkeleton(word).endsWith("الي")) continue; // al-lāʾī's apparent yāʾ is a changed hamzah.
    if (existing.some((a) => a.rule.startsWith("idgham-") && a.range[0] <= first.start && first.start < a.range[1])) continue;
    const meta = RULE_META["idgham-mithlayn"];
    out.push({ rule: "idgham-mithlayn", name: meta.name, range: [first.start, external ? first.end : next.end],
      trigger: { letters: chars.slice(first.start, first.end).join(""), description: meta.name.english },
      derivation: "the first of two identical consonants is sākin and merges into the second",
      citation: { text: "shatibiyyah", lines: [276] }, waqfDependent: atBoundary, confidence: "certain",
      ...(both ? { appliesIn: "wasl" as const } : {}) });
  }
  return out;
}
