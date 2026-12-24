import { AIN, BEH, DAD, DAL, FEH, GHAIN, HAH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THEH, THAL, WAW, YEH, ZAH, ZAIN } from "../../chars.js";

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
  { bases: [REH, SEEN, LAM, TEH] }, // risālat / risālāt
  { bases: [HAH, BEH], doubled: [1] }, // ḥubb
  { bases: [-1, THEH, MEEM] }, // ithm
  { bases: [MEEM, HAH, LAM], doubled: [2] }, // maḥill
  { bases: [REH, -1, SEEN] }, // raʾs
  { bases: [QAF, WAW, LAM] }, // qawl
  { bases: [HAH, SEEN, BEH] }, // ḥasb
  { bases: [NOON, AIN, MEEM] }, // niʿam
  { bases: [WAW, LAM, DAL] }, // walad
  { bases: [-1, JEEM, LAM] }, // ajal
  { bases: [YEH, DAL] }, // yad
  { bases: [MEEM, LAM, KAF] }, // mulk
  { bases: [MEEM, LAM] }, // māl
  { bases: [WAW, LAM, YEH], doubled: [2] }, // waliyy
  { bases: [NOON, SAD, REH] }, // naṣr
  { bases: [WAW, HAH, DAL] }, // waḥd
  { bases: [HAH, SAD, DAL] }, // ḥiṣād
  { bases: [BEH, YEH, NOON] }, // bayn
  { bases: [-1, KHAH, REH] }, // ākhir
  { bases: [-1, MEEM, NOON, TEH] }, // amānat
  { bases: [TEH, QAF, TEH] }, // tuqāt
  { bases: [-1, WAW, LAM, YEH, -1] }, // awliyāʾ
  { bases: [MEEM, WAW, ZAIN, NOON] }, // mawāzīn
  { bases: [KAF, -1, NOON], doubled: [2] }, // ka-anna
  { bases: [AIN, NOON, DAL] }, // ʿind
  { bases: [KHAH, LAM, FEH] }, // khalf
  { bases: [HAH, MEEM, DAL] }, // ḥamd
  { bases: [-1, LAM, WAW, NOON] }, // alwān
  { bases: [YEH, MEEM, NOON] }, // yamīn
  { bases: [REH, ZAIN, QAF] }, // rizq
  { bases: [MEEM, WAW, DAD, AIN] }, // mawāḍiʿ
  { bases: [AIN, BEH, DAL, TEH] }, // ʿibādat
  { bases: [THEH, MEEM, REH] }, // thamar
  { bases: [SAD, DAL, REH] }, // ṣadr
  { bases: [HAH, QAF], doubled: [1] }, // ḥaqq
  { bases: [MEEM, KAF, NOON] }, // makān
  { bases: [JEEM, AIN, LAM] }, // jaʿala
  { bases: [SEEN, KAF, NOON, TEH] }, // sakīnat
  { bases: [MEEM, LAM, -1] }, // malaʾ, with its silent spelling yāʾ
  { bases: [BEH, AIN, DAD] }, // baʿḍ
  { bases: [REH, DAD, WAW, NOON] }, // riḍwān
  { bases: [ZAH, LAM, MEEM] }, // ẓulm
  { bases: [-1, AIN, THAL, BEH], doubled: [2] }, // uʿadhdhibu
  { bases: [YEH, DAD, LAM], doubled: [2] }, // yuḍillu
  { bases: [NOON, TEH, KHAH, THAL] }, // nattakhidhu
  { bases: [REH, WAW, DAL, TEH] }, // rāwadtu
  { bases: [-1, TEH, BEH, AIN] }, // atbaʿa
  { bases: [YEH, LAM, QAF, WAW, NOON] }, // yalqawna
  { bases: [SAD, HAH, BEH] }, // ṣāḥib
  { bases: [NOON, REH] }, // nūr
  { bases: [KAF, LAM, MEEM, TEH] }, // kalimāt
  { bases: [YEH, ZAH, HEH, REH] }, // yuẓhiru
  { bases: [AIN, THAL, BEH] }, // ʿadhāb
  { bases: [JEEM, ZAIN, -1] }, // jazāʾ
  { bases: [LAM, AIN, LAM], doubled: [2] }, // laʿalla
  { bases: [SHEEN, AIN, TEH] }, // shīʿat
  { bases: [KAF, FEH, REH] }, // kufr
  { bases: [LAM, AIN, NOON] }, // laʿana
  { bases: [SEEN, AIN, TEH] }, // saʿat
  { bases: [MEEM, WAW, TEH] }, // mawt
  { bases: [-1, NOON, ZAIN, LAM] }, // anzala
  { bases: [QAF, TEH, LAM] }, // qatala
  { bases: [NOON, BEH, TEH] }, // nabāt
  { bases: [DAD, REH], doubled: [1] }, // ḍarr
  { bases: [KHAH, LAM, QAF, TEH] }, // khalaqta
];
