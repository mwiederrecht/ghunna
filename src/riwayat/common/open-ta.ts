import { AIN, BEH, HAH, MEEM, NOON, QAF, REH, TEH, YEH } from "../../chars.js";
import type { Reading, ReadingItem } from "./phonology.js";

/** Three independently identified feminine words written with open tāʾ,
 * as exemplified by al-Wāfī on Shāṭibiyyah 378. More lexemes need tables. */
export function isKnownFeminineOpenTa(reading: Reading, word: number, letter: number): boolean {
  const consonants = reading.items.filter((item): item is Extract<ReadingItem, { kind: "consonant" }> =>
    item.kind === "consonant" && item.origin.word === word && item.origin.letter <= letter);
  const end = consonants.at(-1), a = consonants.at(-4), b = consonants.at(-3), c = consonants.at(-2);
  if (end?.base !== TEH || end.origin.letter !== letter || !a || !b || !c ||
      a.origin.letter + 1 !== b.origin.letter || b.origin.letter + 1 !== c.origin.letter || c.origin.letter + 1 !== letter) return false;
  return (a.base === REH && a.sourceVowel === "fatha" && b.base === HAH && !b.sourceVowel && c.base === MEEM && c.sourceVowel === "fatha") ||
    (a.base === NOON && a.sourceVowel === "kasra" && b.base === AIN && !b.sourceVowel && c.base === MEEM && c.sourceVowel === "fatha") ||
    (a.base === BEH && a.sourceVowel === "fatha" && b.base === QAF && b.sourceVowel === "kasra" && c.base === YEH && c.sourceVowel === "fatha" && c.geminated);
}
