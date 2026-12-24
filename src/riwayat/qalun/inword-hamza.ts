import { HEH, MEEM, TEH_MARBUTA } from "../../chars.js";
import type { InWordHamzaPolicy } from "../common/inword-hamza.js";
import { nextConsonant } from "../common/reading-rules.js";

/** General Qālūn tashīl and alif separation. Triple-hamzah words require a
 * dedicated lexical treatment and are conservatively left to that table. */
export const qalunInWordHamzaPolicy: InWordHamzaPolicy = (first, second, reading, params) => {
  if (!reading.verseRef || first.vowel !== "fatha") return undefined;
  if (reading.verseRef.surah === 43 && reading.verseRef.ayah === 18 && first.origin.word === 7 &&
      first.origin.letter === 0 && second.origin.letter === 1 && second.sourceVowel === "damma") {
    const selected = params.ashhaduFasl ?? "fasl";
    return { action: "soften-waw", insertAlif: selected === "fasl", selected: `tashil-${selected}`,
      options: ["tashil-fasl", "tashil-no-fasl"], poemLines: [1022] };
  }
  const firstIndex = reading.items.findIndex((item) => item.kind === "hamzah" && item.origin.word === first.origin.word && item.origin.letter === first.origin.letter);
  for (let i = firstIndex - 1; i >= 0; i--) {
    const item = reading.items[i]!;
    if (item.kind === "word-boundary" || item.kind === "verse-boundary") break;
    if (item.kind === "hamzah" && item.origin.word === first.origin.word) return undefined;
    if (item.kind === "vowel" && item.length === "long" && item.cause !== "hamza-fasl") break;
    if (item.kind === "consonant" || item.kind === "tanwin" || item.kind === "unresolved" || item.kind === "wasl") break;
  }
  const vowel = second.vowel ?? second.sourceVowel;
  if (vowel !== "fatha" && vowel !== "kasra" && vowel !== "damma") return undefined;
  const index = reading.items.findIndex((item) => item.kind === "hamzah" && item.origin.word === second.origin.word && item.origin.letter === second.origin.letter);
  const mim = nextConsonant(reading, index);
  if (mim && !mim.external && mim.sound.kind === "hamzah" && mim.sound.origin.word === second.origin.word) return undefined;
  const end = mim && !mim.external ? nextConsonant(reading, mim.index) : undefined;
  const aimmah = vowel === "kasra" && !!mim && !mim.external && mim.sound.kind === "consonant" && mim.sound.base === MEEM && mim.sound.geminated &&
    !!end && !end.external && end.sound.kind === "consonant" && end.sound.origin.word === second.origin.word &&
    (end.sound.sourceBase === TEH_MARBUTA || end.sound.base === TEH_MARBUTA || end.sound.base === HEH);
  const insertAlif = !aimmah;
  const selected = insertAlif ? "tashil-fasl" : "tashil-no-fasl";
  return { action: vowel === "fatha" ? "soften-alif" : vowel === "kasra" ? "soften-ya" : "soften-waw",
    insertAlif, selected, options: [selected], poemLines: aimmah ? [183, 199] : [183, 196, 200] };
};
