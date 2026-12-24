import { AIN, BEH, DAL, FEH, GHAIN, HAH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SEEN, TAH, TEH, THEH, THAL, WAW, YEH } from "../../chars.js";

/** Further attested noun and verbal-object stems, expressed as sounds. */
export const POSSESSIVE_HA_CORPUS: readonly { readonly bases: readonly number[]; readonly doubled?: readonly number[] }[] = [
  { bases: [TEH, KAF, TEH, MEEM, NOON] }, // taktumūna
  { bases: [WAW, REH, THEH] }, // waritha
  { bases: [HAH, DAL, DAL] }, // ḥudūd
  { bases: [-1, TEH, -1, KHAH, THAL, NOON] }, // a-taʾkhudhūna
  { bases: [TEH, -1, KHAH, THAL, NOON] }, // taʾkhudhūna
  { bases: [YEH, SEEN, TEH, NOON, BEH, TAH, NOON] }, // yastanbiṭūna
  { bases: [BEH, YEH, TEH] }, // bayt
  { bases: [YEH, KAF, SEEN, BEH] }, // yaksibu
  { bases: [-1, HAH, BEH, -1], doubled: [2] }, // aḥibbāʾ
  { bases: [YEH, REH, YEH] }, // yuriya
  { bases: [FEH, TEH, NOON, TEH] }, // fitnat
  { bases: [YEH, HAH, BEH, NOON], doubled: [2] }, // yuḥibbūna
  { bases: [YEH, SEEN, TEH, GHAIN, FEH, REH, NOON] }, // yastaghfirūna
  { bases: [KAF, FEH, REH, TEH], doubled: [1] }, // kaffārat
  { bases: [TEH, NOON, LAM] }, // tanālu
  { bases: [YEH, KHAH, FEH] }, // yakhāfu
  { bases: [TAH, AIN, MEEM] }, // ṭaʿām
  { bases: [QAF, LAM, TEH] }, // qultu
  { bases: [AIN, LAM, MEEM, TEH] }, // ʿalimta
  { bases: [REH, HAH, MEEM] }, // raḥima
  { bases: [TEH, DAL, AIN, NOON] }, // tadʿūna
  { bases: [YEH, DAL, AIN, NOON] }, // yadʿūna
  { bases: [HAH, JEEM], doubled: [1] }, // ḥājja
  { bases: [TEH, JEEM, AIN, LAM, NOON] }, // tajʿalūna
  { bases: [YEH, NOON, AIN] }, // yanʿ
];
