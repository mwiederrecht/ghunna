import type { Annotation } from "../../annotation.js";
import { ALEF, DAGGER_ALIF, SMALL_WAW, SMALL_YEH } from "../../chars.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { waslFormKey } from "../common/wasl-key.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { FATHA_IBDAL_FINAL_FORMS, FATHA_IBDAL_FORMS } from "./fatha-ibdal-lexicon.js";

/** Written alif standing for an original sākin fāʾ-hamzah after fatḥah. */
export function fathaIbdal(verse: TokenizedVerse): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const index = FATHA_IBDAL_FORMS.get(waslFormKey(word)) ?? FATHA_IBDAL_FINAL_FORMS.get(waslFormKey(word, true));
    if (index === undefined) continue;
    const core = word.letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base));
    const alif = core[index], previous = core[index - 1];
    if (!alif || alif.base !== ALEF || alif.vowel || previous?.vowel !== "fatha") continue;
    const name = { arabic: "إبدال الهمز الساكن", transliteration: "ibdāl al-hamz al-sākin", english: "substitution of a sākin hamzah" };
    const checked = /^(?:فاتوا|ياتينكم|اتامرون|يامركم)$/u.test(tanwinSkeleton(word));
    out.push({ rule: "ibdal-hamzah", name, range: [alif.start, alif.end],
      trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: name.english },
      derivation: "this independently sourced first-radical sākin hamzah is replaced by alif after fatḥah",
      citation: { text: "shatibiyyah", lines: [214, 215] }, waqfDependent: false, confidence: checked ? "certain" : "flagged" });
  }
  return out;
}
