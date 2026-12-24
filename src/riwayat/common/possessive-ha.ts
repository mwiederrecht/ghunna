import { AIN, BEH, DAD, DAL, FEH, HAH, HAMZA_FAMILY, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SEEN, TAH, TEH, THEH, THAL, WAW, YEH, ZAIN } from "../../chars.js";
import type { Reading, Sound, SoundOrigin } from "./phonology.js";
import { MORE_POSSESSIVE_HA_STEMS } from "./possessive-ha-stems.js";
import { POSSESSIVE_HA_FAMILIES } from "./possessive-ha-families.js";
import { POSSESSIVE_HA_ACTIONS } from "./possessive-ha-actions.js";
import { POSSESSIVE_HA_VERBS } from "./possessive-ha-verbs.js";
import { POSSESSIVE_HA_CORPUS } from "./possessive-ha-corpus.js";
import { POSSESSIVE_HA_ADDITIONAL } from "./possessive-ha-additional.js";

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
  { bases: [FEH, DAD, LAM] }, // faḍl
  { bases: [AIN, BEH, DAL] }, // ʿibād
  { bases: [WAW, REH, -1] }, // warāʾ
  { bases: [ZAIN, WAW, JEEM] }, // zawj
  { bases: [-1, MEEM, REH] }, // amr
  { bases: [REH, SEEN, LAM] }, // rusul / rasūl
  { bases: [MEEM, LAM, -1, KAF, TEH] }, // malāʾikat
  { bases: [KHAH, TAH, -1, TEH] }, // khaṭīʾāt
  { bases: [NOON, ZAIN, LAM], doubled: [1] }, // nazzala
  { bases: [NOON, BEH, THAL] }, // nabadha
  { bases: [YEH, HAH, REH, FEH, NOON], doubled: [2] }, // yuḥarrifūna
  ...MORE_POSSESSIVE_HA_STEMS,
  ...POSSESSIVE_HA_FAMILIES,
  ...POSSESSIVE_HA_ACTIONS,
  ...POSSESSIVE_HA_VERBS,
  ...POSSESSIVE_HA_CORPUS,
  ...POSSESSIVE_HA_ADDITIONAL,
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
