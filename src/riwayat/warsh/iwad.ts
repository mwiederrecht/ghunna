import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, BEH, HAMZA_FAMILY, SMALL_WAW, SMALL_YEH, TEH_MARBUTA } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { TANWIN_IQLAB_FORMS } from "./tanwin-iqlab-lexicon.js";
import { hasExplicitArticle, tanwinSkeleton } from "../common/tanwin-key.js";

/** Stop on explicit fatḥ-tanwīn written on or before an alif seat. */
export function iwadMadd(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !both) continue;
    const seat = word.letters.at(-1), prev = word.letters.at(-2);
    const next = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
    const source = opts.alignedSourceWords?.[word.index];
    const key = tanwinSkeleton(word), nextKey = next && tanwinSkeleton(next);
    const sourceLetters = source?.letters.filter(l => ![SMALL_WAW, SMALL_YEH].includes(l.base));
    const confirmedTanwin = !!source && tanwinSkeleton(source) === key &&
      !!sourceLetters && sourceLetters.slice(-2).some(letter => letter.tanwin === "fath");
    const previous = verse.words[word.index - 1];
    // Wāfī 558 explicitly transmits ṭāʾiran for Nāfiʿ in these two
    // constructions; Ḥafṣ has ṭayran, so identical-skeleton alignment
    // cannot establish this Warsh form.
    const namedTaair = key === "طارا" && !!previous && ["فيكون", "فتكون"].includes(tanwinSkeleton(previous)) &&
      !!nextKey && nextKey.startsWith("باذن");
    // The regular indefinite nouns jazāʾan and māʾan have tanwīn in
    // these independently indexed prepositional constructions.
    const namedNushuran = key === "نشرا" && nextKey === "بين" && word.letters[0]?.vowel === "damma" && word.letters[1]?.vowel === "damma";
    const namedBeforeBa = key === "جزاا" && nextKey === "بما" || key === "ماا" && nextKey === "بقدر";
    const lexicalBeforeBa = next?.letters[0]?.base === BEH && !hasExplicitArticle(word) &&
      TANWIN_IQLAB_FORMS.has(`${key}:fath`);
    const inferred = seat?.vowel === "fatha" && (confirmedTanwin || namedTaair || namedBeforeBa || namedNushuran || lexicalBeforeBa);
    const certain = !!seat && (seat.tanwin === "fath" || confirmedTanwin || namedTaair || namedBeforeBa || namedNushuran);
    if (seat && HAMZA_FAMILY.has(seat.base) && (seat.tanwin === "fath" || inferred)) {
      const meta = RULE_META["madd-iwad"];
      out.push({ rule: "madd-iwad", name: meta.name, range: [seat.start, seat.end],
        trigger: { letters: chars.slice(seat.start, seat.end).join(""), description: meta.name.english },
        derivation: `${confirmedTanwin ? "the aligned word confirms fatḥ-tanwīn; " : namedBeforeBa ? "the independently indexed indefinite noun in this construction has fatḥ-tanwīn; " : ""}at a stop the final hamzah's fatḥ-tanwīn is replaced by a two-count alif; al-Ghayth on bināʾ (2:22) explicitly includes hamzah after alif, and excludes additional badal length for this substitute`,
        citation: { text: "shatibiyyah", lines: [385] },
        waqfDependent: true, confidence: certain ? "certain" : "flagged", counts: 2, ...(both ? { appliesIn: "waqf" as const } : {}) });
      continue;
    }
    if (!seat || !prev || ![ALEF, ALEF_MAKSURA].includes(seat.base) || prev.base === TEH_MARBUTA) continue;
    if (!(seat.tanwin === "fath" || prev.tanwin === "fath" || inferred)) continue;
    const meta = RULE_META["madd-iwad"];
    out.push({ rule: "madd-iwad", name: meta.name, range: [prev.start, seat.end],
      trigger: { letters: chars.slice(prev.start, seat.end).join(""), description: meta.name.english },
      derivation: (inferred ? namedTaair ? "al-Wāfī on 558 identifies Nāfiʿ's ṭāʾiran here, whose fatḥ-tanwīn becomes a two-count alif at the stop" : confirmedTanwin ? "the aligned word confirms fatḥ-tanwīn, replaced at a stop by a two-count alif" : namedNushuran ? "Nāfiʿ reads nushuran before bayna; its fatḥ-tanwīn becomes a two-count alif" :
        "at a stop, this independently indexed tanwīn candidate is replaced by a two-count alif" : "at a stop the explicit fatḥ-tanwīn is replaced by a two-count alif") +
        "; al-Taysīr, Sūrat Hūd, describes replacement of tanwīn by alif at the stop",
      // Line 385 supplies the poem's example; the general source is stated
      // in the derivation. Jazariyyah 103 is about rawm, not ʿiwaḍ.
      citation: { text: "shatibiyyah", lines: namedTaair ? [385, 558] : [385] },
      waqfDependent: true, confidence: inferred && !certain ? "flagged" : "certain", counts: 2, ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  return out;
}
