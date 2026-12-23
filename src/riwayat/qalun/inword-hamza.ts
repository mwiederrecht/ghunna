import { HEH, MEEM, TEH_MARBUTA } from "../../chars.js";
import type { InWordHamzaPolicy } from "../common/inword-hamza.js";
import { nextConsonant } from "../common/reading-rules.js";

/** General Qālūn tashīl and alif separation. Triple-hamzah words require a
 * dedicated lexical treatment and are conservatively left to that table. */
export const qalunInWordHamzaPolicy: InWordHamzaPolicy = (first, second, reading) => {
  const ref = reading.verseRef;
  if (!ref || first.vowel !== "fatha") return undefined;
  if ((ref.surah === 7 && ref.ayah === 123) || (ref.surah === 20 && ref.ayah === 71) ||
      (ref.surah === 26 && ref.ayah === 49) || (ref.surah === 43 && ref.ayah === 58)) return undefined;
  const vowel = second.vowel ?? second.sourceVowel;
  if (vowel !== "fatha" && vowel !== "kasra" && vowel !== "damma") return undefined;
  const index = reading.items.findIndex((item) => item.kind === "hamzah" && item.origin.word === second.origin.word && item.origin.letter === second.origin.letter);
  const mim = nextConsonant(reading, index);
  const end = mim && !mim.external ? nextConsonant(reading, mim.index) : undefined;
  const aimmah = vowel === "kasra" && !!mim && !mim.external && mim.sound.kind === "consonant" && mim.sound.base === MEEM && mim.sound.geminated &&
    !!end && !end.external && end.sound.kind === "consonant" && end.sound.origin.word === second.origin.word &&
    (end.sound.sourceBase === TEH_MARBUTA || end.sound.base === TEH_MARBUTA || end.sound.base === HEH);
  const insertAlif = !aimmah;
  const selected = insertAlif ? "soften-with-alif" : "soften-without-alif";
  return { action: vowel === "fatha" ? "soften-alif" : vowel === "kasra" ? "soften-ya" : "soften-waw",
    insertAlif, selected, options: [selected], poemLines: aimmah ? [183, 199] : [183, 196, 200] };
};
