import { AIN, BEH, DAD, DAL, FEH, HAH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, WAW, YEH, ZAH } from "../../chars.js";

/** Attested nouns with a possessive suffix and verbs with an object suffix.
 * Long vowels are vowel events, so these patterns contain consonants only. */
export const POSSESSIVE_HA_ADDITIONAL: readonly { readonly bases: readonly number[]; readonly doubled?: readonly number[] }[] = [
  { bases: [NOON, BEH, YEH, NOON], doubled: [2] }, // nubayyina
  { bases: [YEH, HEH, DAL, YEH] }, // yahdiya
  { bases: [YEH, TAH, AIN, MEEM] }, // yaṭʿamu
  { bases: [BEH, -1, SEEN] }, // baʾs
  { bases: [YEH, TAH, LAM, BEH] }, // yaṭlubu
  { bases: [KAF, LAM, MEEM], doubled: [1] }, // kallama
  { bases: [YEH, JEEM, REH], doubled: [2] }, // yajurru
  { bases: [YEH, JEEM, DAL, NOON] }, // yajidūna
  { bases: [LAM, KAF, NOON], doubled: [2] }, // lākinna
  { bases: [DAL, BEH, REH] }, // dubur
  { bases: [YEH, REH, KAF, MEEM] }, // yarkumu
  { bases: [KHAH, MEEM, SEEN] }, // khumus
  { bases: [MEEM, -1, MEEM, NOON] }, // maʾman
  { bases: [YEH, HAH, LAM, NOON], doubled: [2] }, // yuḥillūna
  { bases: [YEH, HAH, REH, MEEM, NOON], doubled: [2] }, // yuḥarrimūna
  { bases: [-1, YEH, DAL], doubled: [1] }, // ayyadha
  { bases: [QAF, BEH, REH] }, // qabr
  { bases: [JEEM, NOON, BEH] }, // janb
  { bases: [-1, BEH, DAL, LAM], doubled: [2] }, // ubaddila
  { bases: [SEEN, YEH, BEH, TAH, LAM] }, // sayubṭilu
  { bases: [AIN, REH, SHEEN] }, // ʿarsh
  { bases: [YEH, HAH, BEH, SEEN] }, // yaḥbisu
  { bases: [MEEM, WAW, AIN, DAL] }, // mawʿid
  { bases: [TEH, DAD, REH, NOON], doubled: [2] }, // taḍurrūna
  { bases: [NOON, QAF, SAD], doubled: [2] }, // naquṣṣu
  { bases: [-1, KHAH, THAL] }, // akhdh
  { bases: [-1, KHAH, WAW, TEH] }, // ikhwat
  { bases: [DAL, LAM, WAW] }, // dalw
  { bases: [SEEN, NOON, BEH, LAM] }, // sunbul
  { bases: [REH, HAH, LAM] }, // raḥl
  { bases: [YEH, HAH, FEH, ZAH, NOON] }, // yaḥfaẓūna
  { bases: [NOON, SEEN, LAM, KAF] }, // nasluku
];
