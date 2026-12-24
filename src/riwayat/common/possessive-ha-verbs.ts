import { AIN, BEH, DAL, FEH, HAH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TAH, TEH, YEH } from "../../chars.js";

/** Additional independently identified noun and verb stems with a hāʾ
 * suffix. Long-vowel carriers do not appear in these sound sequences. */
export const POSSESSIVE_HA_VERBS: readonly { readonly bases: readonly number[]; readonly doubled?: readonly number[] }[] = [
  { bases: [TEH, HAH, MEEM, LAM] }, // taḥmilu
  { bases: [KAF, REH, SEEN, YEH], doubled: [3] }, // kursiyy
  { bases: [-1, MEEM, TEH] }, // amāta
  { bases: [YEH, TEH, KHAH, BEH, TAH], doubled: [3] }, // yatakhabbaṭu
  { bases: [YEH, -1, TEH, YEH] }, // yuʾtiya
  { bases: [TEH, -1, KAF, LAM] }, // taʾkulu
  { bases: [YEH, -1, KAF, LAM] }, // yaʾkula
  { bases: [-1, KAF, LAM] }, // akala
  { bases: [LAM, AIN, LAM, MEEM] }, // la-ʿalima
  { bases: [REH, FEH, AIN] }, // rafaʿa
  { bases: [TEH, DAL, REH, KAF] }, // tudriku
  { bases: [-1, KHAH, REH, JEEM] }, // akhraja
  { bases: [-1, DAL, REH, KAF] }, // adraka
  { bases: [FEH, TEH, YEH, TEH] }, // fityat
  { bases: [-1, NOON, AIN, MEEM] }, // anʿum
  { bases: [LAM, YEH, LAM, QAF] }, // li-yulqi
  { bases: [YEH, NOON, SAD, REH] }, // yanṣura
  { bases: [YEH, NOON, LAM] }, // yanāla
  { bases: [LAM, YEH, NOON, SAD, REH, NOON], doubled: [5] }, // la-yanṣuranna
  { bases: [YEH, HAH, SEEN, BEH] }, // yaḥsibu
  { bases: [BEH, NOON, YEH, NOON] }, // bunyān
];
