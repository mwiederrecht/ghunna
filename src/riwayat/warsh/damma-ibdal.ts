import type { Annotation } from "../../annotation.js";
import { DAGGER_ALIF, SMALL_WAW, SMALL_YEH, WAW } from "../../chars.js";
import { isSakin, type TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { waslFormKey } from "../common/wasl-key.js";
import { DAMMA_IBDAL_FORMS } from "./damma-ibdal-lexicon.js";

/** Independently sourced fāʾ-hamzah forms written wāw after ḍammah. */
export function dammaIbdal(verse: TokenizedVerse, existing: readonly Annotation[]): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const index = DAMMA_IBDAL_FORMS.get(waslFormKey(word, true));
    if (index === undefined) continue;
    const core = word.letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base));
    const waw = core[index], before = core[index - 1];
    if (!waw || waw.base !== WAW || !isSakin(waw) || before?.vowel !== "damma" ||
        existing.some((a) => a.rule === "ibdal-hamzah" && a.range[0] === waw.start)) continue;
    const name = { arabic: "إبدال الهمز الساكن", transliteration: "ibdāl al-hamz al-sākin", english: "substitution of a sākin hamzah" };
    out.push({ rule: "ibdal-hamzah", name, range: [waw.start, waw.end],
      trigger: { letters: chars.slice(waw.start, waw.end).join(""), description: name.english },
      derivation: "this independently sourced first-radical sākin hamzah is replaced by wāw after ḍammah",
      citation: { text: "shatibiyyah", lines: [214, 215] }, waqfDependent: false,
      confidence: /^(?:يوخذ|توتون|يوتوا)$/u.test(tanwinSkeleton(word)) ? "certain" : "flagged" });
  }
  return out;
}
