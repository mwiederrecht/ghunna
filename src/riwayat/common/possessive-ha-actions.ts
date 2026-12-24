import { AIN, BEH, DAD, DAL, FEH, HAH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, THEH, WAW, YEH, ZAIN } from "../../chars.js";

/** Sounded possessed stems and verbal objects. -1 is a hamzah-family sound;
 * optional preceding conjunctions and prepositions are handled separately. */
export const POSSESSIVE_HA_ACTIONS: readonly { readonly bases: readonly number[]; readonly doubled?: readonly number[] }[] = [
  { bases: [-1, NOON, ZAIN, LAM, NOON] }, // anzalnā-hu
  { bases: [TEH, REH] }, // tarā-hu
  { bases: [KAF, THAL, BEH], doubled: [1] }, // kadhdhaba-hu
  { bases: [JEEM, -1] }, // jāʾa-hu
  { bases: [JEEM, AIN, LAM, NOON] }, // jaʿalnā-hu
  { bases: [YEH, AIN, DAL] }, // yaʿidu-hu
  { bases: [KHAH, LAM, QAF] }, // khalqa-hu / khalaqa-hu
  { bases: [FEH, AIN, LAM] }, // fiʿla-hu / faʿala-hu
  { bases: [YEH, AIN, LAM, MEEM] }, // yaʿlamu-hu
  { bases: [QAF, LAM, BEH] }, // qalb
  { bases: [QAF, DAL, REH] }, // qadr
  { bases: [TEH, -1, WAW, LAM] }, // taʾwīl
  { bases: [YEH, JEEM, AIN, LAM] }, // yajʿalu-hu
  { bases: [YEH, DAD, AIN, FEH] }, // yuḍāʿifu-hu
  { bases: [HEH, WAW] }, // hawā-hu
  { bases: [MEEM, SEEN], doubled: [1] }, // massa-hu
  { bases: [-1, SHEEN, DAL], doubled: [2] }, // ashudda-hu
  { bases: [-1, MEEM], doubled: [1] }, // umm
  { bases: [BEH, DAL, LAM], doubled: [1] }, // baddala
  { bases: [SEEN, MEEM, AIN] }, // samiʿa
  { bases: [YEH, AIN, REH, FEH, NOON] }, // yaʿrifūna
  { bases: [YEH, BEH, DAL, LAM, NOON], doubled: [2] }, // yubaddilūna
  { bases: [YEH, TAH, QAF, NOON] }, // yuṭīqūna
  { bases: [ZAIN, DAL] }, // zāda
  { bases: [MEEM, ZAIN, HAH, ZAIN, HAH] }, // muzahziḥ
  { bases: [JEEM, WAW, ZAIN] }, // jāwaza
  { bases: [YEH, -1, DAL] }, // yaʾūdu
  { bases: [BEH, AIN, THEH] }, // baʿatha
  { bases: [TEH, -1, KHAH, THAL] }, // taʾkhudhu
  { bases: [-1, SAD, BEH] }, // aṣāba
  { bases: [TEH, REH, KAF] }, // taraka
  { bases: [HAH, MEEM, LAM, TEH] }, // ḥamalta
  { bases: [DAL, KHAH, LAM] }, // dakhala
  { bases: [LAM, TEH, NOON, SAD, REH, NOON], doubled: [5] }, // la-tanṣurunna
  { bases: [LAM, TEH, BEH, YEH, NOON, NOON], doubled: [3, 5] }, // la-tubayyinunna
  { bases: [-1, KHAH, ZAIN, YEH, TEH] }, // akhzayta
];
