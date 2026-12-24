import { AIN, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, BEH, FEH, HAH, HAMZA_FAMILY, HEH, KAF, LAM, MEEM, NOON, TEH, WAW, YEH } from "../../chars.js";
import type { Reading, SoundOrigin } from "./phonology.js";
import type { MimJamPolicy } from "./mim-jam.js";
import { nextConsonant } from "./reading-rules.js";

/** Moving forms whose plural suffix is independently recognizable even when
 * the print represents its link with an extra small wāw. */
function knownMovingSuffix(reading: Reading, index: number, suffix: number): boolean {
  const target = reading.items[index];
  if (target?.kind !== "consonant" || target.sourceVowel !== "damma") return false;
  const preceding = reading.items.slice(0, index).filter((item) => "origin" in item && item.origin.word === target.origin.word &&
    (item.kind === "consonant" || item.kind === "hamzah"));
  const bases = preceding.map((item) => item.kind === "consonant" ? item.base : item.kind === "hamzah" ? item.base ?? ALEF_HAMZA_ABOVE : -1);
  if (bases.at(-1) !== suffix) return false;
  bases.pop();
  if (bases.length > 0 && [WAW, FEH].includes(bases[0] ?? -1) && preceding[0]?.kind === "consonant" &&
      preceding[0].sourceVowel === "fatha") bases.shift();
  const is = (...expected: number[]) => expected.length === bases.length && expected.every((base, i) =>
    base === -1 ? HAMZA_FAMILY.has(bases[i] ?? -2) : bases[i] === base);
  if (suffix === HEH) return is() || is(LAM) || is(BEH) || is(MEEM, NOON) || is(AIN, NOON) ||
    is(AIN, LAM, YEH) || is(-1, LAM, YEH) || is(FEH) && reading.items.slice(0, index).some((item) =>
      item.kind === "vowel" && item.origin.word === target.origin.word && item.length === "long" && item.vowel === "kasra");
  if (suffix === KAF) return is(LAM) || is(BEH) || is(AIN, LAM, YEH);
  return suffix === TEH && (is(ALEF_HAMZA_ABOVE, NOON) || is(ALEF_HAMZA_BELOW, NOON) || is(-1, NOON));
}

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
    // In ḥ-k-m the kāf is a root consonant, not the kāf of -kum. Its
    // preceding ḥāʾ is intrinsically sākin (fa-ḥkum, yaḥkum, uḥkum).
    if (suffix.base === KAF) {
      const before = reading.items.slice(0, index - 2).filter((item) => item.kind === "consonant" && item.origin.word === origin.word).at(-1);
      if (before?.kind === "consonant" && before.base === HAH && before.sourceVowel == null && before.sakin) return false;
    }
    for (let i = index + 1; i < reading.items.length; i++) {
      const item = reading.items[i]!;
      if (item.kind === "word-boundary" || item.kind === "verse-boundary") break;
      if (!("origin" in item) || item.origin.word !== origin.word) break;
      if (item.origin.letter === origin.letter && item.kind === "vowel") continue;
      if (item.kind === "vowel" && item.length === "long" && item.cause === "sila-mim") continue;
      // The wāw of a verb's plural (taktumū l-ḥaqqa) is a letter of its own.
      if (item.kind !== "omitted" || item.reason === "madd-before-wasl") return false;
    }
    // A moving root-final mīm, as in yaḥkumu, is not a plural suffix.
    // The suffix can move before waṣl or before its explicit ṣilah wāw.
    if (mim.sourceVowel && !nextConsonant(reading, index)?.crossedWasl && !knownMovingSuffix(reading, index, suffix.base)) return false;
    return suffix.base === HEH ? vowel.vowel === "damma" || vowel.vowel === "kasra" :
      (suffix.base === KAF || suffix.base === TEH) && vowel.vowel === "damma";
  },
};
