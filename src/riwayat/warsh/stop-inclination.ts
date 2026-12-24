import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, REH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { inclinableMaqsura, RHYME_SURAHS } from "./dhawat.js";
import { availableDhawat, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";

/** A stop restores the alif dropped before tanwīn or a connecting hamzah,
 * and with it the reader's inclination (al-Wāfī on 335–338). Al-aqṣā,
 * aqṣā and ṭaghā are of yāʾ origin though written with alif (291). */
export function restoredInclination(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  for (const word of verse.words) {
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    if (!stopped) continue;
    const seat = word.letters.at(-1), before = word.letters.at(-2);
    if (!seat || !before || seat.vowel || seat.shadda || seat.sukun || (seat.tanwin ?? "fath") !== "fath") continue;
    if (seat.base === ALEF && tanwinSkeleton(word) === "كلتا") {
      const kilta = { arabic: "ألف كلتا وقفًا", transliteration: "alif kiltā waqfan", english: "final alif of kiltā at a stop" };
      out.push({ rule: "dhawat-al-ya", name: kilta, range: [before.start, seat.end],
        trigger: { letters: chars.slice(before.start, seat.end).join(""), description: kilta.english },
        derivation: "the alif of kiltā is a dual ending for the reciters, hence fatḥ, and a feminine ending for others, hence taqlīl. Al-Nashr, vol. 2 p. 79, accepts both and leans to fatḥ; Ghayth on al-Kahf calls fatḥ better known",
        citation: { text: "shatibiyyah", lines: [291, 292, 293, 335, 336] }, waqfDependent: true, confidence: "certain",
        wajh: { selected: "fath", options: ["fath"] }, transmittedReadings: [
          { reading: "fath", source: { work: "al-Nashr", location: "II, p. 79" }, conditions: "at a stop; preferred there and in Ghayth" },
          { reading: "taqlil", source: { work: "al-Nashr", location: "II, p. 79" }, conditions: "at a stop, taking the alif as a feminine ending" }] });
      continue;
    }
    if (!(seat.base === ALEF_MAKSURA && inclinableMaqsura(word)) &&
        !(seat.base === ALEF && /^(?:(?:ال)?اقصا|طغا)$/u.test(tanwinSkeleton(word)))) continue;
    const fixed = final && !!opts.verseRef && RHYME_SURAHS.has(opts.verseRef.surah) || before.base === REH;
    const selected = fixed ? "taqlil" : choices.dhawat;
    const name = fixed ? { arabic: "تقليل الألف وقفًا", transliteration: "taqlīl al-alif waqfan", english: "partial inclination at a stop" } :
      { arabic: "ذوات الياء وقفًا", transliteration: "dhawāt al-yāʾ waqfan", english: "inclination options at a stop" };
    out.push({ rule: fixed ? "taqlil" : "dhawat-al-ya", name, range: [before.start, seat.end],
      trigger: { letters: chars.slice(before.start, seat.end).join(""), description: name.english },
      derivation: fixed ? "at the stop the suppressed alif returns with taqlīl in this rāʾ form or verse ending" :
        "at the stop the suppressed alif returns with the selected fatḥ or taqlīl, subject to the badal restriction",
      citation: { text: "shatibiyyah", lines: seat.tanwin ? [291, 292, 296, 314, 315, 337, 338] : [291, 292, 296, 314, 315, 335, 336] },
      waqfDependent: true, confidence: "certain", wajh: { selected, options: fixed ? ["taqlil"] : availableDhawat(choices) },
      ...(!fixed ? { tahrirat: TAHRIRAT_SOURCE } : {}) });
  }
  return out;
}
