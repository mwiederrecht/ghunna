/** Reviewed lexical correspondences, independent of the provisional skeletal
 * matcher. Indices are zero-based among recognized words in each verse.
 * They refer to the supplied editions and are not a general alignment rule. */
export interface ReviewedAlignment {
  farshId: string;
  lines: readonly number[];
  duri: readonly [number, number, number];
  susi: readonly [number, number, number];
  hafs: readonly [number, number, number];
  analysis: "nun-vs-ya" | "ya-vs-ta" | "ta-vs-ya" | "feminine-vs-pronoun" | "interrogative-encoding" | "yaqdi-vs-yaquss" | "anjaytana-vs-anjana";
  beforeOffset?: number;
  afterOffset?: number;
  explanation: string;
}

const personChange = (farshId: string, ayah: number, index: number): ReviewedAlignment => ({
  farshId, lines: [825], duri: [17, ayah, index], susi: [17, ayah, index], hafs: [17, ayah, index], analysis: "nun-vs-ya",
  explanation: "Abu Amr has first-person-plural nun where Hafs has third-person ya; the remaining word skeleton and neighboring anchors agree.",
});

const otherVariant = (farshId: string, ayah: number, index: number, line: number, analysis: ReviewedAlignment["analysis"], explanation: string): ReviewedAlignment => ({
  farshId, lines: [line], duri: [17, ayah, index], susi: [17, ayah, index], hafs: [17, ayah, index], analysis, explanation,
});

/** Source-named variants; each keeps its poem line and analysis. */
export const REVIEWED_ALIGNMENTS: readonly ReviewedAlignment[] = [
  personChange("nakhsifa-bikum", 68, 2),
  personChange("nursila-alaykum-hasiban", 68, 7),
  personChange("nuidakum-fihi", 69, 3),
  personChange("fanursila-alaykum-qasifan", 69, 7),
  personChange("fanughriqakum", 69, 12),
  otherVariant("alla-yattakhidhu", 2, 8, 816, "ya-vs-ta", "Abu Amr reads the third person and Hafs the second person."),
  otherVariant("sayyiatan-isra", 38, 3, 821, "feminine-vs-pronoun", "Abu Amr reads the feminine accusative noun and Hafs a masculine pronoun suffix."),
  otherVariant("kama-taquluna-isra", 42, 6, 823, "ta-vs-ya", "Abu Amr reads the second person and Hafs the third person."),
  otherVariant("a-idha-isra-first", 49, 1, 789, "interrogative-encoding", "Both read a question; Abu Amr inserts an alif and eases the second hamza."),
  otherVariant("a-inna-isra-first", 49, 5, 789, "interrogative-encoding", "Both read a question; Abu Amr inserts an alif and eases the second hamza."),
  otherVariant("a-idha-isra-second", 98, 6, 789, "interrogative-encoding", "Both read a question; Abu Amr inserts an alif and eases the second hamza."),
  otherVariant("a-inna-isra-second", 98, 10, 789, "interrogative-encoding", "Both read a question; Abu Amr inserts an alif and eases the second hamza."),
  { farshId: "yaqdi-al-haqq", lines: [641, 642, 643], duri: [6, 58, 17], susi: [6, 58, 17], hafs: [6, 57, 17], analysis: "yaqdi-vs-yaquss", explanation: "Abu Amr reads yaqdi and Hafs reads yaquss; the adjacent words anchor the correspondence." },
  { farshId: "lainn-anjaytana", lines: [644, 645], duri: [6, 64, 11], susi: [6, 64, 11], hafs: [6, 63, 11], analysis: "anjaytana-vs-anjana", explanation: "Abu Amr reads the addressed anjaytana and Hafs the anjana form; the adjacent words anchor the correspondence." },
  { farshId: "yajalunahu-qaratis", lines: [654], duri: [6, 92, 25], susi: [6, 92, 25], hafs: [6, 91, 25], analysis: "ya-vs-ta", explanation: "Abu Amr reads the third person and Hafs the second person." },
  { farshId: "yubdunaha-qaratis", lines: [654], duri: [6, 92, 27], susi: [6, 92, 27], hafs: [6, 91, 27], analysis: "ya-vs-ta", afterOffset: 2, explanation: "Abu Amr reads the third person and Hafs the second person; the following verb is also a variant." },
  { farshId: "wa-yukhfuna-kathiran", lines: [654], duri: [6, 92, 28], susi: [6, 92, 28], hafs: [6, 91, 28], analysis: "ya-vs-ta", beforeOffset: 2, explanation: "Abu Amr reads the third person and Hafs the second person; the preceding verb is also a variant." },
];
