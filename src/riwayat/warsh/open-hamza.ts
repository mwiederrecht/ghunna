import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, DAL, FEH, JEEM, KHAH, LAM, MEEM, NOON, REH, TEH, THAL, WAW, YEH } from "../../chars.js";
import type { TokenizedVerse } from "../../tokenizer.js";

/** Lexical fāʾ-hamzah families with open hamzah after ḍammah. */
export function openHamzaIbdal(verse: TokenizedVerse): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!, waw = word.letters[i]!, a = word.letters[i + 1]!, b = word.letters[i + 2], c = word.letters[i + 3];
    if (![MEEM, YEH, TEH, NOON, ALEF_HAMZA_ABOVE].includes(prev.base) || prev.vowel !== "damma" ||
        waw.base !== WAW || waw.vowel !== "fatha") continue;
    const yuakhidh = a.base === ALEF && b?.base === KHAH && c?.base === THAL;
    const muallafa = a.base === LAM && a.shadda && b?.base === FEH;
    const muadhdhin = a.base === THAL && a.shadda && b?.base === NOON;
    const yuayyid = a.base === YEH && a.shadda && b?.base === DAL;
    const yuakhkhar = a.base === KHAH && a.shadda && b?.base === REH;
    const muajjal = a.base === JEEM && a.shadda && b?.base === LAM;
    const yuaddi = a.base === DAL && a.shadda;
    if (!(yuakhidh || muallafa || muadhdhin || yuayyid || yuakhkhar || muajjal || yuaddi)) continue;
    const name = { arabic: "إبدال الهمز المفتوح بعد الضم", transliteration: "ibdāl al-hamz al-maftūḥ baʿda al-ḍamm", english: "substitution of open hamzah after ḍammah" };
    out.push({ rule: "ibdal-hamzah", name, range: [waw.start, waw.end],
      trigger: { letters: chars.slice(waw.start, waw.end).join(""), description: name.english },
      derivation: "in this listed fāʾ-hamzah family an original open hamzah after ḍammah is replaced by wāw",
      citation: { text: "shatibiyyah", lines: [215] }, waqfDependent: false, confidence: "certain" });
  }
  return out;
}
