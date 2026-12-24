import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HEH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import type { WarshJunctionOptions } from "./verse-junction.js";
import { RHYME_SURAHS } from "./dhawat.js";
import { inclinationContext } from "../common/inclination-context.js";

/** Mandatory verse-ending taqlīl, excluding tanwīn ʿiwaḍ and hāʾ suffixes. */
export function headAyahTaqlil(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  if (!opts.verseRef || !RHYME_SURAHS.has(opts.verseRef.surah)) return [];
  const word = verse.words.at(-1);
  if (!word) return [];
  const last = word.letters.at(-1);
  const prev = word.letters.at(-2);
  const before = word.letters.at(-3);
  if (!last || !prev) return [];
  // A final alif of feminine hāʾ is not the underlying ending covered here.
  if (last.base === ALEF && prev.base === HEH) return [];
  if (last.tanwin || prev.tanwin || (last.base === ALEF && last.sukun)) return [];
  if (last.base === ALEF && prev.base === WAW && prev.vowel === null) return [];
  const seat = last.base === DAGGER_ALIF && prev.base === ALEF_MAKSURA;
  // Before a following sākin the muṣḥaf can omit the alif; the bare final
  // seat returns as an inclined alif only at a stop.
  const restored = [ALEF_MAKSURA, YEH].includes(last.base) && !last.vowel && !last.shadda && !last.sukun && prev.vowel === "fatha";
  const stopped = opts.stopAt === word.index || opts.mode === "stop";
  const both = opts.mode === "both" && opts.stopAt !== word.index;
  // The basmalah begins with a moving consonant, so the alif is sounded there.
  const beforeBasmalah = (opts as WarshJunctionOptions).basmalahAfterSurah === "join";
  if (!(seat || last.base === ALEF || restored) || (restored && !stopped && !both && !beforeBasmalah)) return [];
  // A written bare seat represents an alif suppressed in connection. Its
  // inclination exists only when the alif returns at a stop, including when
  // the caller requests the stop directly rather than mode "both".
  const context = restored && !beforeBasmalah ? "waqf" : inclinationContext(verse, word, opts);
  if (context === "none") return [];
  const start = seat ? before?.start ?? prev.start : prev.start;
  const chars = [...verse.text];
  const trigger = chars.slice(start, last.end).join("");
  return [{ rule: "taqlil",
    name: { arabic: "تقليل رؤوس الآي", transliteration: "taqlīl ruʾūs al-āy", english: "partial inclination at a verse ending" },
    range: [start, last.end], trigger: { letters: trigger, description: "partial inclination at a verse ending" },
    derivation: "this ending alif in one of the eleven sūrahs is read with taqlīl; it is not a tanwīn replacement or feminine hāʾ suffix",
    citation: { text: "shatibiyyah", lines: context === "waqf" ? [306, 307, 308, 315, 335, 336] : [306, 307, 308, 315] },
    waqfDependent: context === "waqf", confidence: "certain", wajh: { selected: "taqlil", options: ["taqlil"] },
    ...(context === "waqf" && both ? { appliesIn: "waqf" as const } : {}) }];
}
