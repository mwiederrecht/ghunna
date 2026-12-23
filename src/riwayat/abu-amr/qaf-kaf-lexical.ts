/** Explicit lexical analyses for qāf–kāf–mīm candidates whose preceding
 * sound is not established by the private audit reader. References use the
 * Dūrī/Sūsī verse count and zero-based skeletal word indices. */
export interface QafKafLexicalAnalysis {
  surah: number;
  ayah: number;
  wordIndex: number;
  id: string;
  analysis: "preceding-sakin" | "qaf-sakin-small-idgham" | "noun-excluded-by-source-census";
  sources: readonly string[];
}
export const QAF_KAF_LEXICAL_ANALYSES: readonly QafKafLexicalAnalysis[] = [
  { surah: 2, ayah: 62, wordIndex: 4, id: "fawqakum", analysis: "preceding-sakin", sources: ["al-Wafi on 182", "al-Taysir vol. 1 p. 22"] },
  { surah: 2, ayah: 92, wordIndex: 4, id: "fawqakum", analysis: "preceding-sakin", sources: ["al-Wafi on 182", "al-Taysir vol. 1 p. 22"] },
  { surah: 6, ayah: 66, wordIndex: 9, id: "fawqikum", analysis: "preceding-sakin", sources: ["al-Wafi on 182", "al-Taysir vol. 1 p. 22"] },
  { surah: 18, ayah: 19, wordIndex: 22, id: "biwarqikum", analysis: "preceding-sakin", sources: ["al-Wafi on 836", "al-Taysir vol. 1 p. 21", "al-Nashr vol. 1 p. 285"] },
  { surah: 23, ayah: 17, wordIndex: 2, id: "fawqakum", analysis: "preceding-sakin", sources: ["al-Wafi on 182", "al-Taysir vol. 1 p. 22"] },
  { surah: 24, ayah: 59, wordIndex: 48, id: "sadiqikum", analysis: "preceding-sakin", sources: ["al-Nashr vol. 1 p. 285"] },
  { surah: 30, ayah: 45, wordIndex: 6, id: "liyudhiqakum", analysis: "preceding-sakin", sources: ["al-Wafi on 958", "al-Nashr vol. 1 p. 285"] },
  { surah: 31, ayah: 27, wordIndex: 1, id: "ma-khalqukum", analysis: "preceding-sakin", sources: ["al-Nashr vol. 1 p. 285"] },
  { surah: 33, ayah: 10, wordIndex: 3, id: "fawqikum", analysis: "preceding-sakin", sources: ["al-Wafi on 182", "al-Taysir vol. 1 p. 22"] },
  { surah: 45, ayah: 3, wordIndex: 1, id: "fi-khalqikum", analysis: "preceding-sakin", sources: ["al-Wafi on 1031", "al-Nashr vol. 1 p. 285"] },
  { surah: 51, ayah: 22, wordIndex: 2, id: "rizqukum-dhariyat", analysis: "noun-excluded-by-source-census", sources: ["al-Nashr vol. 1 p. 285"] },
  { surah: 56, ayah: 85, wordIndex: 1, id: "rizqakum-waqia", analysis: "noun-excluded-by-source-census", sources: ["al-Nashr vol. 1 p. 285"] },
  { surah: 77, ayah: 20, wordIndex: 1, id: "nakhluqkum", analysis: "qaf-sakin-small-idgham", sources: ["al-Wafi on 139–140", "al-Nashr vol. 1 p. 285"] },
  { surah: 78, ayah: 12, wordIndex: 1, id: "fawqakum", analysis: "preceding-sakin", sources: ["al-Wafi on 182", "al-Taysir vol. 1 p. 22"] },
];
