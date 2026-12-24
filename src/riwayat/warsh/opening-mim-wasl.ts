import type { Annotation } from "../../annotation.js";
import { MEEM } from "../../chars.js";
import { RULE_META } from "../../rules/meta.js";
import type { WarshJunctionOptions } from "./verse-junction.js";
import type { AnnotateOptions } from "../../engine.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { openingWords } from "./fawatih.js";

/** Al-Wāfī on 177–178: in Āl ʿImrān the final mīm of the
 * letter-name acquires fatḥ to separate two sukūns before Allāh. */
export function openingMimBeforeAllah(verse: TokenizedVerse, opts: AnnotateOptions, annotations: Annotation[]): Annotation[] {
  const count = (opts as WarshJunctionOptions).openingMimAllah;
  if (count !== undefined && count !== 2 && count !== 6) throw new RangeError("openingMimAllah must be 2 or 6");
  if (opts.verseRef?.surah !== 3 || opts.verseRef.ayah !== 1) return annotations;
  const opening = openingWords(verse, opts).at(-1);
  const mim = opening?.letters.at(-1);
  const inside = opening && verse.words[opening.index + 1];
  const next = inside ?? (opening && opts.followingText && opts.mode !== "stop" ?
    tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
  if (!opening || mim?.base !== MEEM || !next || tanwinSkeleton(next) !== "الله" || opts.stopAt === opening.index) return annotations;
  const length = count ?? 6;
  return annotations.map(a => a.rule === "madd-lazim-harfi-mukhaffaf" && a.range[0] === mim.start && a.range[1] === mim.end ? {
    ...a, rule: count === 2 ? "madd-tabii" : a.rule,
    name: count === 2 ? RULE_META["madd-tabii"].name : a.name,
    trigger: { ...a.trigger, description: count === 2 ? RULE_META["madd-tabii"].name.english : a.trigger.description },
    counts: length, waqfDependent: true,
    derivation: "the final mīm of the opening letter-name takes fatḥ to separate two sukūns before Allāh; six or two counts are transmitted",
    citation: { text: "shatibiyyah" as const, lines: [176, 177, 178] },
    wajh: { selected: `${length} ḥarakāt`, options: ["6 ḥarakāt", "2 ḥarakāt"] },
  } : a);
}

/** The mīm's connecting fatḥah also makes the following divine-name lām
 * heavy, whether the two words share a verse record or cross one. */
export function openingMimAllahWeight(verse: TokenizedVerse, opts: AnnotateOptions, annotations: Annotation[]): Annotation[] {
  if (opts.verseRef?.surah !== 3) return annotations;
  let divineName: TokenizedVerse["words"][number] | undefined;
  if (opts.verseRef.ayah === 1) {
    const opening = openingWords(verse, opts).at(-1);
    if (!opening || opts.stopAt === opening.index) return annotations;
    divineName = verse.words[opening.index + 1];
  } else if (opts.verseRef.ayah === 2 && opts.precedingText && !opts.startFresh) {
    const previous = tokenize(opts.precedingText, { profile: "kfgqpc" });
    const opening = openingWords(previous, { verseRef: { surah: 3, ayah: 1 } }).at(-1);
    if (!opening || opening.index !== previous.words.length - 1) return annotations;
    divineName = verse.words[0];
  }
  if (!divineName || tanwinSkeleton(divineName) !== "الله") return annotations;
  const word = divineName;
  return annotations.map(a => a.rule === "lam-jalalah-tarqiq" && a.range[0] >= word.start && a.range[1] <= word.end ? {
    ...a, rule: "lam-jalalah-tafkhim", name: RULE_META["lam-jalalah-tafkhim"].name,
    trigger: { ...a.trigger, description: RULE_META["lam-jalalah-tafkhim"].name.english },
    derivation: "the opening mīm takes fatḥ to separate the two sākin consonants, so the following lām of Allāh is heavy",
    citation: { text: "shatibiyyah" as const, lines: [177, 363, 364] },
  } : a);
}
