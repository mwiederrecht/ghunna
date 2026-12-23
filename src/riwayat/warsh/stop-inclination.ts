import type { Annotation } from "../../annotation.js";
import { ALEF_MAKSURA, REH, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { RHYME_SURAHS } from "./dhawat.js";
import { availableDhawat, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";

/** Sourced forms where the stop restores an alif suppressed in connection.
 * This list is deliberately limited; other endings need separate derivation. */
// Al-Wāfī's examples on 335–338, including the examples from al-Taysīr,
// establish these forms independently of the silent-alif printing signs.
const ROOTS = ["الاعلي", "الكبري", "ينسي", "اهتدي", "طوي", "الاشقي", "هدي", "سوي", "ضحي", "مسمي", "قري", "مفتري",
  "موسي", "عيسي", "ذكري", "مصفي", "مصلي", "مولي", "النصاري", "طغي", "جني"];
export function restoredInclination(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  for (const word of verse.words) {
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !both) continue;
    const seat = word.letters.at(-1), before = word.letters.at(-2);
    if (!seat || !before || ![ALEF_MAKSURA, YEH].includes(seat.base) || seat.vowel || seat.shadda || seat.sukun) continue;
    const skeleton = tanwinSkeleton(word);
    const unprefixed = (skeleton[0] === "و" || skeleton[0] === "ف") ? skeleton.slice(1) : skeleton;
    // The article does not change the underlying yāʾ-derived ending.
    const root = ROOTS.find(x => unprefixed === x || (!x.startsWith("ال") && unprefixed === `ال${x}`));
    if (!root) continue;
    const head = final && !!opts.verseRef && RHYME_SURAHS.has(opts.verseRef.surah);
    const fixed = head || before.base === REH;
    const selected = fixed ? "taqlil" : choices.dhawat;
    const name = fixed ? { arabic: "تقليل الألف وقفًا", transliteration: "taqlīl al-alif waqfan", english: "partial inclination at a stop" } :
      { arabic: "ذوات الياء وقفًا", transliteration: "dhawāt al-yāʾ waqfan", english: "inclination options at a stop" };
    out.push({ rule: fixed ? "taqlil" : "dhawat-al-ya", name, range: [before.start, seat.end],
      trigger: { letters: chars.slice(before.start, seat.end).join(""), description: name.english },
      derivation: fixed ? "at the stop the suppressed alif returns with taqlīl in this rāʾ form or verse ending" :
        "at the stop the suppressed alif returns with the selected fatḥ or taqlīl, subject to the badal restriction",
      citation: { text: "shatibiyyah", lines: seat.tanwin ? [291, 292, 314, 315, 337, 338] : [291, 292, 314, 315, 335, 336] },
      waqfDependent: true, confidence: "certain", wajh: { selected, options: fixed ? ["taqlil"] : availableDhawat(choices) },
      ...(!fixed ? { tahrirat: TAHRIRAT_SOURCE } : {}), ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  return out;
}
