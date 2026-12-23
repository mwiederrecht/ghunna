import { AIN, BEH, DAD, FEH, HAH, HEH, JEEM, LAM, MEEM, NOON, REH, SEEN, SHEEN, TAH, TEH, WAW, YEH } from "../../chars.js";

/** Further lexical stems bearing a suffixed hāʾ. -1 is a hamzah family
 * sound. Long-vowel carriers are omitted from these consonant sequences. */
export const MORE_POSSESSIVE_HA_STEMS: readonly { readonly bases: readonly number[]; readonly doubled?: readonly number[] }[] = [
  { bases: [WAW, JEEM, HEH] }, // wajh
  { bases: [-1, JEEM, REH] }, // ajr
  { bases: [SEEN, MEEM] }, // ism
  { bases: [SEEN, BEH, HAH, NOON] }, // subḥān
  { bases: [YEH, TEH, LAM, NOON] }, // yatlūna
  { bases: [TEH, LAM, WAW, TEH] }, // tilāwat
  { bases: [-1, HEH, LAM] }, // ahl
  { bases: [NOON, FEH, SEEN] }, // nafs
  { bases: [SHEEN, TAH, REH] }, // shaṭr
  { bases: [-1, MEEM, TEH, AIN], doubled: [2] }, // umattiʿ
  { bases: [-1, DAD, TAH, REH], doubled: [3] }, // aḍṭarr
];
