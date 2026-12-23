import { AIN, BEH, DAL, GHAIN, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TAH, TEH, THAL, WAW, YEH } from "../../chars.js";

/** Further sounded stems of possessed nouns and particles. Hamzah-family
 * sounds use -1; silent or long-vowel carriers are not stem consonants. */
export const POSSESSIVE_HA_FAMILIES: readonly { readonly bases: readonly number[]; readonly doubled?: readonly number[] }[] = [
  { bases: [DAL, NOON] }, // dīn / dūn
  { bases: [QAF, BEH, LAM] }, // qabl
  { bases: [YEH, DAL, YEH] }, // yaday
  { bases: [-1, KHAH] }, // akh
  { bases: [GHAIN, YEH, REH] }, // ghayr
  { bases: [SEEN, BEH, LAM] }, // sabīl
  { bases: [-1, THAL, NOON] }, // idhn
  { bases: [AIN, LAM, MEEM] }, // ʿilm
  { bases: [AIN, MEEM, LAM] }, // ʿamal
  { bases: [KAF, TEH, BEH] }, // kitāb
  { bases: [QAF, MEEM, SAD] }, // qamīṣ
  { bases: [NOON, AIN, MEEM, TEH] }, // niʿmat
  { bases: [MEEM, REH, -1, TEH] }, // imraʾat
  { bases: [BEH, TAH, NOON] }, // baṭn
  { bases: [JEEM, NOON, DAL] }, // jund
  { bases: [WAW, AIN, DAL] }, // waʿd
  { bases: [KAF, LAM], doubled: [1] }, // kull
  { bases: [THAL, REH, YEH, TEH], doubled: [1, 2] }, // dhurriyyat
];
