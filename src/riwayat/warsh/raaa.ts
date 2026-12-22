import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, FEH, HAMZA_FAMILY, HEH, KAF, REH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";
import { originalStopVowel } from "./stop-vowel.js";

/** Past raʾā before a moving sound, and at a stop before an original sākin. */
export function raaa(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices, existing: readonly Annotation[]): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  const nextVerse = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }) : undefined;
  for (const word of verse.words) for (let i = 0; i + 2 < word.letters.length; i++) {
    const ra = word.letters[i]!, hamza = word.letters[i + 1]!, alif = word.letters[i + 2]!;
    const twoPartAlif = [ALEF_MAKSURA, YEH].includes(alif.base) && word.letters[i + 3]?.base === DAGGER_ALIF;
    const suffixIndex = i + (twoPartAlif ? 4 : 3);
    const alifEnd = twoPartAlif ? word.letters[i + 3]!.end : alif.end;
    const suffix = word.letters[suffixIndex];
    if (ra.base !== REH || !HAMZA_FAMILY.has(hamza.base) || (alif.base !== ALEF && !twoPartAlif) ||
        !word.letters.slice(0, i).every((l) => [WAW, FEH].includes(l.base)) ||
        (suffix && ![HEH, KAF].includes(suffix.base))) continue;
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    const following = verse.words[word.index + 1]?.letters[0] ?? (final ? nextVerse?.words[0]?.letters[0] : undefined);
    const elided = !suffix && (!following || following.base === ALEF);
    if (elided && !stopped && !both) continue;
    const context = elided && both ? "waqf" as const : undefined;
    for (const letter of [ra, hamza]) {
      const name = { arabic: "تقليل حرفي رأى", transliteration: "taqlīl ḥarfay raʾā", english: "partial inclination in raʾā" };
      out.push({ rule: "taqlil", name, range: [letter.start, letter.end],
        trigger: { letters: chars.slice(letter.start, letter.end).join(""), description: name.english },
        derivation: "Warsh inclines both rāʾ and hamzah of past raʾā when its alif is pronounced",
        citation: { text: "shatibiyyah", lines: [646, 647, 648, 649] }, waqfDependent: !suffix, confidence: "certain",
        ...(context ? { appliesIn: context } : {}) });
    }
    const suffixStops = !!suffix && suffixIndex === word.letters.length - 1 &&
      !(opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah));
    if (suffixStops && stopped) continue; // the later ʿāriḍ pass takes precedence
    let badalContext: "wasl" | "waqf" | undefined = context;
    if (suffixStops && both) badalContext = "wasl";
    // KFGQPC may split the one vowel between a yāʾ seat and a dagger
    // alif. A ruling beginning on either part governs the same vowel.
    const competing = existing.filter((a) => a.rule.startsWith("madd-") && a.range[0] < alifEnd && alif.start < a.range[1]);
    if (both && !badalContext && competing.some((a) => a.appliesIn === "wasl")) badalContext = "waqf";
    if (!competing.some((a) => !a.appliesIn || !badalContext || a.appliesIn === badalContext)) {
      const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name, range: [hamza.start, alifEnd],
        trigger: { letters: chars.slice(alif.start, alifEnd).join(""), description: name.english },
        derivation: "the original alif of past raʾā follows hamzah and has the transmitted badal lengths when pronounced",
        citation: { text: "shatibiyyah", lines: [171, 172, 647, 649] }, waqfDependent: !suffix, confidence: "certain", counts: choices.badal,
        wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map((n) => `${n} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE,
        ...(badalContext ? { appliesIn: badalContext } : {}) });
    }
  }
  return out;
}
