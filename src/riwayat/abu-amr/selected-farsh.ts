/** Selected farsh entries; deliberately not an exhaustive inventory. Verse
 * references are edition-specific and are not interchangeable across the
 * Basran and Kufan verse-counting traditions. */
export interface FarshEntry {
  id: string;
  lines: readonly number[];
  reference: { duri: readonly [number, number]; susi: readonly [number, number]; hafs: readonly [number, number] };
  /** Ordinal for repeated related words in the cited verse. */
  occurrence: number;
  reading: { duri: readonly string[]; susi: readonly string[]; hafs: readonly string[] };
}
export const SELECTED_FARSH: readonly FarshEntry[] = [
  { id: "wa-ma-yukhadiun", lines: [445], reference: { duri: [2, 8], susi: [2, 8], hafs: [2, 9] }, occurrence: 2, reading: { duri: ["yukhadiun"], susi: ["yukhadiun"], hafs: ["yakhdaun"] } },
  { id: "bima-kanu-yukadhibun", lines: [446], reference: { duri: [2, 9], susi: [2, 9], hafs: [2, 10] }, occurrence: 1, reading: { duri: ["yukadhibun"], susi: ["yukadhibun"], hafs: ["yakdhibun"] } },
  { id: "tuqbalu-shafaatun", lines: [453], reference: { duri: [2, 47], susi: [2, 47], hafs: [2, 48] }, occurrence: 1, reading: { duri: ["ta-feminine"], susi: ["ta-feminine"], hafs: ["ya-masculine"] } },
  { id: "waadna-musa-baqara", lines: [453], reference: { duri: [2, 50], susi: [2, 50], hafs: [2, 51] }, occurrence: 1, reading: { duri: ["waadna-without-alif"], susi: ["waadna-without-alif"], hafs: ["waadna-with-alif"] } },
  { id: "waadna-musa-araf", lines: [453], reference: { duri: [7, 142], susi: [7, 142], hafs: [7, 142] }, occurrence: 1, reading: { duri: ["waadna-without-alif"], susi: ["waadna-without-alif"], hafs: ["waadna-with-alif"] } },
  { id: "waadnakum-ta-ha", lines: [453], reference: { duri: [20, 78], susi: [20, 78], hafs: [20, 80] }, occurrence: 1, reading: { duri: ["waadnakum-without-alif"], susi: ["waadnakum-without-alif"], hafs: ["waadnakum-with-alif"] } },
  { id: "tazzaharuna-baqara", lines: [465], reference: { duri: [2, 84], susi: [2, 84], hafs: [2, 85] }, occurrence: 1, reading: { duri: ["zha-shaddah"], susi: ["zha-shaddah"], hafs: ["zha-unshaddened"] } },
  { id: "tazzahara-tahrim", lines: [465], reference: { duri: [66, 4], susi: [66, 4], hafs: [66, 4] }, occurrence: 1, reading: { duri: ["zha-shaddah"], susi: ["zha-shaddah"], hafs: ["zha-unshaddened"] } },
  { id: "tafdohum", lines: [466], reference: { duri: [2, 84], susi: [2, 84], hafs: [2, 85] }, occurrence: 1, reading: { duri: ["ta-fatha-fa-sukun-no-alif"], susi: ["ta-fatha-fa-sukun-no-alif"], hafs: ["ta-damma-fa-fatha-alif"] } },
  { id: "am-yaquluna", lines: [487], reference: { duri: [2, 139], susi: [2, 139], hafs: [2, 140] }, occurrence: 1, reading: { duri: ["initial-ya-third-person"], susi: ["initial-ya-third-person"], hafs: ["initial-ta-second-person"] } },
  { id: "la-rafath", lines: [505], reference: { duri: [2, 196], susi: [2, 196], hafs: [2, 197] }, occurrence: 1, reading: { duri: ["rafath-raised-with-tanwin"], susi: ["rafath-raised-with-tanwin"], hafs: ["rafath-fatha-without-tanwin"] } },
  { id: "la-fusuq", lines: [505], reference: { duri: [2, 196], susi: [2, 196], hafs: [2, 197] }, occurrence: 1, reading: { duri: ["fusuq-raised-with-tanwin"], susi: ["fusuq-raised-with-tanwin"], hafs: ["fusuq-fatha-without-tanwin"] } },
  { id: "qul-al-afw", lines: [509], reference: { duri: [2, 218], susi: [2, 218], hafs: [2, 219] }, occurrence: 1, reading: { duri: ["waw-damma"], susi: ["waw-damma"], hafs: ["waw-fatha"] } },
  { id: "anhu-man-amila", lines: [641, 642, 643], reference: { duri: [6, 55], susi: [6, 55], hafs: [6, 54] }, occurrence: 1, reading: { duri: ["initial-hamza-kasra"], susi: ["initial-hamza-kasra"], hafs: ["initial-hamza-fatha"] } },
  { id: "fa-anhu-ghafur", lines: [641, 642, 643], reference: { duri: [6, 55], susi: [6, 55], hafs: [6, 54] }, occurrence: 2, reading: { duri: ["initial-hamza-kasra"], susi: ["initial-hamza-kasra"], hafs: ["initial-hamza-fatha"] } },
  { id: "yaqdi-al-haqq", lines: [641, 642, 643], reference: { duri: [6, 58], susi: [6, 58], hafs: [6, 57] }, occurrence: 1, reading: { duri: ["yaqdi"], susi: ["yaqdi"], hafs: ["yaquss"] } },
  { id: "lainn-anjaytana", lines: [644, 645], reference: { duri: [6, 64], susi: [6, 64], hafs: [6, 63] }, occurrence: 1, reading: { duri: ["anjaytana"], susi: ["anjaytana"], hafs: ["anjana"] } },
  { id: "qul-allah-yunjikum", lines: [644, 645], reference: { duri: [6, 65], susi: [6, 65], hafs: [6, 64] }, occurrence: 1, reading: { duri: ["nun-sukun-jim-unshaddened"], susi: ["nun-sukun-jim-unshaddened"], hafs: ["nun-fatha-jim-shaddah"] } },
];

/** Find candidates by that edition's own verse reference; the caller must
 * still resolve the word/occurrence and apply the reading. */
export function selectedFarshAt(surah: number, ayah: number, edition: "duri" | "susi" | "hafs"): readonly FarshEntry[] {
  return SELECTED_FARSH.filter(entry => entry.reference[edition][0] === surah && entry.reference[edition][1] === ayah);
}
