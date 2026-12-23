import { HEH, KAF, MEEM, TEH } from "../../chars.js";
import type { Reading, SoundOrigin } from "./phonology.js";
import type { MimJamPolicy } from "./mim-jam.js";
import { nextConsonant } from "./reading-rules.js";

/** Productive pronoun suffixes -hum/-him, -kum and -tum. Both the suffix
 * consonant and its short vowel must belong to the same word as the mīm. */
export const PRONOMINAL_MIM: MimJamPolicy = {
  isMimJam(origin: SoundOrigin, reading: Reading): boolean {
    const index = reading.items.findIndex((item) => item.kind === "consonant" && item.base === MEEM &&
      item.origin.word === origin.word && item.origin.letter === origin.letter);
    if (index < 2) return false;
    const mim = reading.items[index];
    // The dual suffixes -humā/-kumā/-tumā have a moving mīm followed by
    // alif; they are not the plural mīm covered by Shāṭibiyyah 111.
    if (mim?.kind !== "consonant" || mim.sourceVowel === "fatha" || mim.sourceTanwin) return false;
    const vowel = reading.items[index - 1], suffix = reading.items[index - 2];
    if (!vowel || vowel.kind !== "vowel" || vowel.length !== "short" || !suffix || suffix.kind !== "consonant" ||
        suffix.origin.word !== origin.word || vowel.origin.word !== origin.word || suffix.origin.letter + 1 !== origin.letter ||
        vowel.origin.letter !== suffix.origin.letter) return false;
    let hasSila = false;
    for (let i = index + 1; i < reading.items.length; i++) {
      const item = reading.items[i]!;
      if (item.kind === "word-boundary" || item.kind === "verse-boundary") break;
      if (!("origin" in item) || item.origin.word !== origin.word) break;
      if (item.origin.letter === origin.letter && item.kind === "vowel") continue;
      if (item.kind === "vowel" && item.length === "long" && item.cause === "sila-mim") { hasSila = true; continue; }
      if (item.kind !== "omitted") return false;
    }
    // A moving root-final mīm, as in yaḥkumu, is not a plural suffix.
    // The suffix can move before waṣl or before its explicit ṣilah wāw.
    if (mim.sourceVowel && !hasSila && !nextConsonant(reading, index)?.crossedWasl) return false;
    return suffix.base === HEH ? vowel.vowel === "damma" || vowel.vowel === "kasra" :
      (suffix.base === KAF || suffix.base === TEH) && vowel.vowel === "damma";
  },
};
