import type { Annotation } from "../../annotation.js";
import { DAGGER_ALIF, TEH, TEH_MARBUTA } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

const OPEN_FORMS = ["رحمت", "نعمت", "امرات", "سنت", "لعنت", "معصيت", "كلمت", "بقيت", "قرت", "فطرت", "شجرت", "جنت", "ابنت"];

/** Nāfiʿ follows the written feminine ending at a stop (376–378). */
export function stopFeminineTa(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const last = word.letters.at(-1);
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    if (!last || (!stopped && !both)) continue;
    // The listed singular forms do not include a plural -āt alif. Without
    // this distinction baqarāt was mistaken for prefixed qurrat.
    const open = last.base === TEH && !word.letters.some(l=>l.base===DAGGER_ALIF) && OPEN_FORMS.some((name) => {
      const skeleton = tanwinSkeleton(word);
      const spelling=skeleton === name || skeleton.endsWith(name) && /^[وفبلك]{1,2}$/u.test(skeleton.slice(0, -name.length));
      if (!spelling) return false;
      // These nouns have a sākin middle consonant. A moving middle
      // consonant can instead be a past-tense verb, e.g. laʿanat.
      if (["رحمت","نعمت","لعنت"].includes(name) && word.letters.at(-3)?.vowel) return false;
      return true;
    });
    if (last.base !== TEH_MARBUTA && !open) continue;
    const namedExample = open && /^(?:و|ف)?(?:رحمت|نعمت|بقيت)$/u.test(tanwinSkeleton(word)) &&
      !!verse.words[word.index + 1] && tanwinSkeleton(verse.words[word.index + 1]!) === "الله";
    // Al-Aʿrāf 7:137 (7:136 here): all read the singular and the spelling is
    // disputed. This edition writes hāʾ; al-Nashr and Ghayth rely on tāʾ.
    const disputed = !open && opts.verseRef?.surah === 7 && tanwinSkeleton(word) === "كلمة" &&
      !!verse.words[word.index + 1] && tanwinSkeleton(verse.words[word.index + 1]!) === "ربك";
    const name = open ? RULE_META["waqf-ta-maftuha"].name :
      { arabic: "الوقف على هاء التأنيث", transliteration: "waqf ʿalā hāʾ al-taʾnīth", english: "stop on feminine hāʾ" };
    out.push({ rule: open ? "waqf-ta-maftuha" : "waqf-ta-marbuta", name, range: [last.start, last.end],
      trigger: { letters: chars.slice(last.start, last.end).join(""), description: name.english },
      derivation: open ? `this feminine ending is written with open tāʾ, which Nāfiʿ retains at the stop${namedExample ? "; al-Wāfī on 378 names this construction" : ""}` :
        `the feminine tāʾ marbūṭah is pronounced as hāʾ at the stop${disputed ? "; the spelling of this word is disputed, and Nāfiʿ stops with tāʾ where it is written with tāʾ" : ""}`,
      citation: { text: "shatibiyyah", lines: [376, 378] },
      ...(disputed ? { transmittedReadings: [
        { reading: "ha", source: { work: "Ghayth al-Nafʿ", location: "al-Aʿrāf, 7:137" }, conditions: "where the word is written with hāʾ, as in this edition" },
        { reading: "ta", source: { work: "al-Nashr", location: "II, p. 130" }, conditions: "where the word is written with tāʾ, the spelling al-Nashr lists and Ghayth relies on" }] } : {}),
      ...(open ? { otherCitations: [{ text: "jazariyyah" as const, lines: [93, 94, 95, 96, 97, 98, 99] }] } : {}),
      waqfDependent: true, confidence: "certain", ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  return out;
}
