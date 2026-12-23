import { AIN, BEH, DAL, FEH, HAH, HAMZA_FAMILY, HEH, LAM, MEEM, QAF, REH, TEH, THEH, WAW, YEH } from "../../chars.js";
import type { Reading, Sound, SoundOrigin } from "./phonology.js";

interface Stem { readonly bases: readonly number[]; readonly doubled?: readonly number[] }
/** Unambiguous common possessed nouns. Lexical identity comes from the
 * sounded stem; neither membership nor treatment comes from a ṣilah mark. */
const STEMS: readonly Stem[] = [
  { bases: [REH, BEH], doubled: [1] }, // rabb
  { bases: [QAF, WAW, MEEM] }, // qawm
  { bases: [BEH, AIN, DAL] }, // baʿd
  { bases: [HAH, WAW, LAM] }, // ḥawl
  { bases: [MEEM, THEH, LAM] }, // mithl
  { bases: [MEEM, THEH, QAF] }, // mīthāq
  { bases: [REH, HAH, MEEM, TEH] }, // raḥmat
  { bases: [-1, YEH, TEH] }, // āyāt
  { bases: [AIN, HEH, DAL] }, // ʿahd
];

export function isPossessiveHa(origin: SoundOrigin, reading: Reading): boolean {
  const sounds = reading.items.filter((item): item is Sound => "origin" in item && item.origin.word === origin.word);
  const index = sounds.findIndex((item) => item.kind === "consonant" && item.base === HEH && item.origin.letter === origin.letter);
  const ha = sounds[index];
  if (index < 0 || ha?.kind !== "consonant" || (ha.sourceVowel !== "kasra" && ha.sourceVowel !== "damma") || ha.sourceTanwin) return false;
  const stem = sounds.slice(0, index).filter((item): item is Extract<Sound, { kind: "consonant" | "hamzah" }> => item.kind === "consonant" || item.kind === "hamzah");
  const offsets = [0];
  for (let i = 0; i < 2 && i < stem.length; i++) {
    const p = stem[i];
    if (p?.kind !== "consonant" || !(([WAW, FEH].includes(p.base) && p.sourceVowel === "fatha") ||
        ([BEH, LAM].includes(p.base) && p.sourceVowel === "kasra"))) break;
    offsets.push(i + 1);
  }
  return offsets.some((offset) => STEMS.some((pattern) => stem.length - offset === pattern.bases.length &&
    pattern.bases.every((base, i) => {
      const sound = stem[offset + i], actual = sound?.kind === "consonant" ? sound.base : sound?.base;
      return (base === -1 ? HAMZA_FAMILY.has(actual ?? -2) : actual === base) &&
        (!pattern.doubled?.includes(i) || sound?.kind === "consonant" && sound.geminated);
    })));
}
