import type { Annotation } from "../../annotation.js";
import { BEH, DAGGER_ALIF, REH, SEEN, SMALL_WAW, SMALL_YEH, THAL, YEH } from "../../chars.js";
import type { TokenizedVerse } from "../../tokenizer.js";
/** The three expressly named medial-hamzah exceptions, Wāfī c139. */
export function medialIbdal(verse: TokenizedVerse): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  for (const word of verse.words) {
    const core = word.letters.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base));
    const skeleton = core.map(l => String.fromCodePoint(l.base)).join("");
    if (!/^(?:(?:و|ف)?ل?بيس(?:ما)?|(?:و|ف)?بير|(?:و|ف|ب|ك|ل)?الذيب)$/u.test(skeleton)) continue;
    const index = core.findIndex((l, i) => l.base === YEH && core[i - 1]?.vowel === "kasra" &&
      (core[i - 1]?.base === BEH && [SEEN, REH].includes(core[i + 1]?.base ?? -1) ||
       core[i - 1]?.base === THAL && core[i + 1]?.base === BEH));
    const y = core[index]; if (!y || y.vowel || y.shadda || y.sukun) continue;
    // The noun bīs at Aʿrāf 7:165 has a long yāʾ, not the substituted
    // sākin hamzah of the verb biʾsa (Wāfī on 704–705).
    const after = core[index + 1];
    if (after?.base === SEEN && (after.vowel !== "fatha" || !!after.tanwin)) continue;
    const name = { arabic: "إبدال الهمز الساكن", transliteration: "ibdāl al-hamz al-sākin", english: "substitution of a sākin hamzah" };
    out.push({ rule: "ibdal-hamzah", name, range: [y.start, y.end],
      trigger: { letters: chars.slice(y.start, y.end).join(""), description: name.english },
      derivation: "the original medial sākin hamzah of biʾr, biʾsa or al-dhiʾb is replaced by yāʾ",
      citation: { text: "shatibiyyah", lines: [222] }, waqfDependent: false, confidence: "certain" });
  }
  return out;
}
