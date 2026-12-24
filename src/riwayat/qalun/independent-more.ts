import { AIN, ALEF, ALEF_HAMZA_ABOVE, DAGGER_ALIF, DAD, FEH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, TEH, WAW, YEH } from "../../chars.js";

/** Unchanged words whose edition-specific verse segmentation prevents a
 * one-to-one alignment. Vowels here are lexical, not assimilation signs. */
export const QALUN_UNALIGNED_FORMS = [
  { bases: [MEEM, ALEF, LAM, KAF], vowels: ["fatha", null, "fatha", "fatha"] }, // mā laka
  { bases: [WAW, FEH, REH, AIN, WAW, NOON], vowels: ["fatha", "kasra", null, "fatha", null, "fatha"] }, // wa-firʿawna
  { bases: [YEH, DAGGER_ALIF, ALEF_HAMZA_ABOVE, YEH, HEH, ALEF], vowels: ["fatha", null, "fatha", "damma", "fatha", null], doubled: [3] }, // yā ayyuhā
  { bases: [WAW, HEH, ALEF, MEEM, DAGGER_ALIF, NOON], vowels: ["fatha", "fatha", null, "fatha", null, "fatha"] }, // wa-hāmāna
  { bases: [WAW, QAF, ALEF, REH, WAW, NOON], vowels: ["fatha", "fatha", null, "damma", null, "fatha"] }, // wa-qārūna
  { bases: [AIN, YEH, NOON, DAGGER_ALIF, NOON], vowels: ["fatha", null, "fatha", null, "kasra"] }, // ʿaynāni
  { bases: [TEH, JEEM, REH, YEH, DAGGER_ALIF, NOON], vowels: ["fatha", null, "kasra", "fatha", null, "kasra"] }, // tajriyāni
  { bases: [NOON, DAD, ALEF, KHAH, TEH, DAGGER_ALIF, NOON], vowels: ["fatha", "fatha", null, "fatha", "fatha", null, "kasra"], doubled: [1] }, // naḍḍākhatāni
] as const;
